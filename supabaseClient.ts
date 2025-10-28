import { createClient } from '@supabase/supabase-js';

// ACTION REQUISE : Remplacez les valeurs ci-dessous par vos propres informations Supabase.
// Vous pouvez les trouver dans votre tableau de bord Supabase -> Settings -> API.

const supabaseUrl = 'VOTRE_URL_SUPABASE'; // Exemple : 'https://abcdefghijk.supabase.co'
const supabaseAnonKey = 'VOTRE_CLE_ANON_SUPABASE'; // C'est la clé publique 'anon'

// Affiche un message d'erreur clair dans la console si les clés ne sont pas configurées.
// L'application affichera une erreur gérée par React à l'utilisateur.
if (!supabaseUrl || !supabaseAnonKey || supabaseUrl === 'VOTRE_URL_SUPABASE') {
  console.error("CRITICAL: Supabase credentials are not set in supabaseClient.ts. The application will not be able to fetch data.");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Structure de table attendue dans Supabase :
//
// 1. Table `categories`
//    - id: uuid (clé primaire)
//    - name: text
//    - created_at: timestamptz
//
// 2. Table `options`
//    - id: uuid (clé primaire)
//    - name: text
//    - price: numeric
//    - image: text (URL)
//    - description: text
//    - previewImage: text (URL)
//    - isActive: boolean (default: true)
//    - category_id: uuid (clé étrangère liée à categories.id)
//    - created_at: timestamptz
//
// Assurez-vous d'activer RLS (Row Level Security) sur vos tables et de créer
// des politiques pour autoriser la lecture (`SELECT`) par tout le monde.
