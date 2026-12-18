<?php
// Reçoit la demande de devis de tfbs.fr et l'envoie par e-mail à TFBS, avec le SMTP de l'hébergement OVH.
// Appelé par public/devis.php. Rien n'est enregistré, sauf un compteur d'envois anonyme (voir envoiAutorise).
// Repris de l'approche du site Dr.Home (même auteur), adapté aux champs d'un chantier forestier.
declare(strict_types=1);

use PHPMailer\PHPMailer\PHPMailer;

ini_set('display_errors', '0');

require __DIR__ . '/phpmailer/Exception.php';
require __DIR__ . '/phpmailer/PHPMailer.php';
require __DIR__ . '/phpmailer/SMTP.php';

const PHOTOS_MAX = 6;
const PHOTO_OCTETS_MAX = 8 * 1024 * 1024;
const TOTAL_OCTETS_MAX = 15 * 1024 * 1024; // l'encodage des pièces jointes ajoute un tiers : l'e-mail reste sous 25 Mo
const TYPES_PHOTO = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];

const ENVOIS_PAR_HEURE = 5;  // par visiteur
const ENVOIS_PAR_JOUR = 60;  // pour tout le site : protège la boîte de TFBS et le quota d'envoi d'OVH

// Listes fermées : seules ces valeurs sont acceptées (le formulaire propose exactement celles-ci).
const PROFILS = ['Collectivité', 'Entreprise ou BTP', 'Agriculteur ou forestier', 'Particulier'];
const PRESTATIONS = ['Broyage forestier', 'Abattage et débardage', 'Abattage par démontage', 'Élagage', 'Bois de chauffage', 'Autre'];
const DELAIS = ['Urgent', 'Dans le mois', 'Dans les 3 mois', 'Pas de date précise'];

final class DemandeRefusee extends RuntimeException
{
}

/** Message de secours : le numéro de TFBS s'il est renseigné dans config-smtp.php. */
function secours(array $config = []): string
{
    $telephone = trim((string) ($config['telephone'] ?? ''));
    return $telephone !== '' ? "Appelez-nous au $telephone." : 'Réessayez dans quelques minutes, ou appelez-nous.';
}

/**
 * Avec JavaScript : réponse JSON (la page passe ensuite à /merci/).
 * Sans : redirection vers /merci/, ou vers la page devis qui affiche le message d'erreur visé par l'ancre.
 */
function repondre(int $statut, string $message): never
{
    $reussi = $statut === 200;
    header('Cache-Control: no-store');
    if (str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json')) {
        http_response_code($statut);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => $reussi, 'message' => $message], JSON_UNESCAPED_UNICODE);
    } else {
        header('Location: ' . ($reussi ? '/merci/' : '/devis/#demande-refusee'), true, 303);
    }
    exit;
}

/** Texte d'un champ, sans caractère de contrôle. Les retours à la ligne ne sont gardés que pour le message. */
function champ(string $nom, int $longueurMax, bool $plusieursLignes = false): string
{
    $valeur = $_POST[$nom] ?? '';
    if (!is_string($valeur) || !mb_check_encoding($valeur, 'UTF-8')) {
        return '';
    }
    $valeur = str_replace(["\r\n", "\r"], "\n", $valeur);
    $valeur = preg_replace($plusieursLignes ? '/[\x00-\x09\x0B-\x1F\x7F]/' : '/[\x00-\x1F\x7F]+/', ' ', $valeur);
    return mb_substr(trim($valeur), 0, $longueurMax);
}

/** Valeur choisie dans une liste fermée, ou chaîne vide. */
function choix(string $nom, array $permis): string
{
    $valeur = champ($nom, 60);
    return in_array($valeur, $permis, true) ? $valeur : '';
}

/** Cases cochées dans une liste fermée. */
function cases(string $nom, array $permis): array
{
    $valeurs = $_POST[$nom] ?? [];
    if (!is_array($valeurs)) {
        return [];
    }
    return array_values(array_intersect($permis, array_filter($valeurs, 'is_string')));
}

/** Photos jointes, vérifiées sur leur contenu : ni le nom ni le type annoncés par le navigateur ne comptent. */
function photos(): array
{
    $fichiers = $_FILES['photos'] ?? null;
    if ($fichiers === null || !is_array($fichiers['error'])) {
        return [];
    }
    $photos = [];
    $total = 0;
    foreach ($fichiers['error'] as $i => $erreur) {
        if ($erreur === UPLOAD_ERR_NO_FILE) {
            continue;
        }
        if ($erreur === UPLOAD_ERR_INI_SIZE || $erreur === UPLOAD_ERR_FORM_SIZE) {
            throw new DemandeRefusee('Une photo est trop lourde (8 Mo maximum).', 413);
        }
        $chemin = $fichiers['tmp_name'][$i];
        if ($erreur !== UPLOAD_ERR_OK || !is_uploaded_file($chemin)) {
            throw new DemandeRefusee('Une photo n’a pas pu être reçue. Réessayez, ou envoyez votre demande sans photo.', 400);
        }
        $octets = filesize($chemin);
        $total += $octets;
        if ($octets > PHOTO_OCTETS_MAX || $total > TOTAL_OCTETS_MAX) {
            throw new DemandeRefusee('Les photos sont trop lourdes (8 Mo par photo, 15 Mo en tout).', 413);
        }
        $type = (new finfo(FILEINFO_MIME_TYPE))->file($chemin);
        if (!isset(TYPES_PHOTO[$type]) || getimagesize($chemin) === false) {
            throw new DemandeRefusee('Seules les photos JPEG, PNG ou WebP sont acceptées.', 415);
        }
        $photos[] = ['chemin' => $chemin, 'nom' => 'chantier-' . (count($photos) + 1) . '.' . TYPES_PHOTO[$type], 'type' => $type];
        if (count($photos) > PHOTOS_MAX) {
            throw new DemandeRefusee('Six photos maximum.', 400);
        }
    }
    return $photos;
}

/**
 * Limite d'envois. L'adresse IP n'est jamais enregistrée : seule une empreinte chiffrée l'est. Passé 24 heures, elle est effacée à la demande suivante.
 * Si le compteur est inaccessible, la demande passe : mieux vaut un message de trop qu'un chantier perdu.
 */
function envoiAutorise(string $secret): bool
{
    $dossier = __DIR__ . '/donnees';
    if (!is_dir($dossier)) {
        @mkdir($dossier, 0700);
    }
    $compteur = @fopen("$dossier/envois.json", 'c+');
    if ($compteur === false || !flock($compteur, LOCK_EX)) {
        error_log('Devis : compteur d’envois inaccessible.');
        return true;
    }
    $maintenant = time();
    $envois = json_decode(stream_get_contents($compteur) ?: '[]', true) ?: [];
    $envois = array_values(array_filter($envois, fn ($e) => $e[1] > $maintenant - 86400));

    $visiteur = hash_hmac('sha256', $_SERVER['REMOTE_ADDR'] ?? '', $secret);
    $recents = array_filter($envois, fn ($e) => $e[0] === $visiteur && $e[1] > $maintenant - 3600);
    $autorise = count($recents) < ENVOIS_PAR_HEURE && count($envois) < ENVOIS_PAR_JOUR;
    if ($autorise) {
        $envois[] = [$visiteur, $maintenant];
    }
    ftruncate($compteur, 0);
    rewind($compteur);
    fwrite($compteur, json_encode($envois));
    fclose($compteur);
    return $autorise;
}

function envoyer(array $config, array $demande, array $photos): void
{
    $mail = new PHPMailer(true);
    $mail->isSMTP();
    $mail->Host = $config['hote'];
    $mail->Port = (int) $config['port'];
    $mail->SMTPAuth = true;
    $mail->SMTPSecure = ($config['chiffrement'] ?? 'ssl') === 'tls' ? PHPMailer::ENCRYPTION_STARTTLS : PHPMailer::ENCRYPTION_SMTPS;
    $mail->Username = $config['utilisateur'];
    $mail->Password = $config['mot_de_passe'];
    $mail->Timeout = 15;
    $mail->CharSet = PHPMailer::CHARSET_UTF8;

    // L'expéditeur reste l'adresse du domaine (SPF, DMARC). Le visiteur est en « Répondre à ».
    $mail->setFrom($config['utilisateur'], 'Site TFBS');
    $mail->addAddress($config['destinataire']);
    if ($demande['E-mail'] !== '') {
        $mail->addReplyTo($demande['E-mail'], $demande['Nom']);
    }
    $mail->Subject = "Demande de devis : {$demande['Prestations']}, {$demande['Commune']}";

    $lignes = [];
    foreach ($demande as $libelle => $valeur) {
        if ($valeur !== '') {
            $lignes[] = $libelle === 'Description' ? "\nDescription du chantier :\n$valeur" : "$libelle : $valeur";
        }
    }
    $lignes[] = "\n" . match (count($photos)) {
        0 => 'Aucune photo jointe.',
        1 => '1 photo jointe.',
        default => count($photos) . ' photos jointes.',
    };
    $mail->Body = implode("\n", $lignes) . "\n\nDemande envoyée depuis le formulaire de tfbs.fr.";

    foreach ($photos as $photo) {
        $mail->addAttachment($photo['chemin'], $photo['nom'], PHPMailer::ENCODING_BASE64, $photo['type']);
    }
    $mail->send();
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Location: /devis/', true, 303);
    exit;
}

// Un « require » d'un fichier absent arrête PHP sans exception : on vérifie avant.
$fichierConfig = __DIR__ . '/config-smtp.php';
if (!is_file($fichierConfig)) {
    error_log('Devis : serveur/config-smtp.php absent.');
    repondre(502, 'La demande n’a pas pu être envoyée. ' . secours());
}
$config = require $fichierConfig;

try {
    // Une page d'un autre site ne peut pas utiliser le formulaire.
    $origine = $_SERVER['HTTP_ORIGIN'] ?? '';
    if ($origine !== '' && parse_url($origine, PHP_URL_HOST) !== parse_url('//' . $_SERVER['HTTP_HOST'], PHP_URL_HOST)) {
        throw new DemandeRefusee('La demande n’a pas pu être envoyée. ' . secours($config), 403);
    }
    // Au-delà de la taille acceptée par le serveur, PHP vide tout le formulaire.
    if ($_POST === []) {
        throw new DemandeRefusee('Les photos sont trop lourdes (8 Mo par photo, 15 Mo en tout).', 413);
    }
    // Champ piège, invisible pour un visiteur : s'il est rempli, c'est un robot. On répond comme si tout allait bien.
    if (champ('site_web', 200) !== '') {
        repondre(200, 'Votre demande est envoyée.');
    }

    $demande = [
        'Vous êtes' => choix('profil', PROFILS),
        'Prestations' => implode(', ', cases('prestations', PRESTATIONS)),
        'Commune' => champ('commune', 100),
        'Surface approximative' => champ('surface', 100),
        'Délai souhaité' => choix('delai', DELAIS),
        'Description' => champ('description', 5000, true),
        'Nom' => champ('nom', 150),
        'Téléphone' => champ('telephone', 30),
        'E-mail' => champ('email', 200),
    ];
    $obligatoires = ['Vous êtes', 'Prestations', 'Commune', 'Nom', 'Téléphone'];
    foreach ($obligatoires as $libelle) {
        if ($demande[$libelle] === '') {
            throw new DemandeRefusee("Il manque une information : « $libelle ».", 422);
        }
    }
    if (preg_match_all('/\d/', $demande['Téléphone']) < 8) {
        throw new DemandeRefusee('Le numéro de téléphone semble incomplet.', 422);
    }
    if ($demande['E-mail'] !== '' && filter_var($demande['E-mail'], FILTER_VALIDATE_EMAIL) === false) {
        throw new DemandeRefusee('L’adresse e-mail semble incorrecte.', 422);
    }
    $photos = photos();

    if (!envoiAutorise($config['mot_de_passe'])) {
        throw new DemandeRefusee('Trop de demandes envoyées à la suite. ' . secours($config), 429);
    }
    envoyer($config, $demande, $photos);
    repondre(200, 'Votre demande est envoyée.');
} catch (DemandeRefusee $refus) {
    repondre($refus->getCode(), $refus->getMessage());
} catch (Throwable $erreur) {
    // Le détail reste dans le journal du serveur, jamais à l'écran.
    error_log('Devis : ' . $erreur->getMessage());
    repondre(502, 'La demande n’a pas pu être envoyée. ' . secours($config));
}
