import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// 1. Vos dictionnaires de traduction
const resources = {
  fr: {
    translation: {
      unauthorize_action: "Action non autorisé",
      unauthorize_action_message: "Le type d’action sélectionné n’est pas pris en charge par ce type de formulaire.",
      close_btn: "Quitter",
      confirmation_btn: "Confirmer",
      nodata_selected:"Sélection requise",
      nodata_selected_message:"Veuillez sélectionner un élément avant d’exécuter cette action.",
      notification:"Information",
      notification_success:"L'opération s'est terminée avec succès.",
      delete_warn:"Confirmation de suppression",
      delete_warn_message: "Êtes-vous sûr de vouloir supprimer l'élément  ? Cette action est irréversible.",
      action_confirm:"Confirmation de l'action",
      action_confirm_message:"Vous êtes sur le point d'exécuter l'action sélectionnée. Souhaitez-vous poursuivre ?",
      config_lost_risk:"Cette opération peut entraîner la perte des configurations actuellement enregistrées. Si vous poursuivez, certaines de vos personnalisations pourraient être définitivement supprimées. \n\nSouhaitez-vous réellement continuer ?",
      create_btn:"Créer",
      delete_btn:"Supprimer",
      cancel_btn:"Annuler",
      update_btn:"Modifier",
      save_btn:'Enregistrer',
      apply_btn:"Appliquer",
      reinit_btn:"Réinitialiser",
      filesize_warning:"Fichier trop lourd",
      filesize_warning_message:"La taille de l'image ne doit pas dépasser",
      login_error: "Identifiants ou Mot de passe incorrects.",
      connexion_fail:"Échec de la connexion",
      user:"Utilisateur",
      password:"Mot de passe",
      change_passord:"Changer le mot de passe",
      forget_password:"Mot de passe oublié ?",
      duplicate_key:"Clé primaire déjà utilisée",
      duplicate_key_message:"La valeur renseignée pour la clé primaire est déjà associée à un enregistrement existant. Veuillez utiliser une valeur différente.",
      language: "Langue :",
      logout: "Se déconnecter",
      like_lb: "Contient",
      notlike_lb:"Ne contient pas",
      is_null_lb: "Est Null",
      is_not_null_lb: "N'est pas null",
      filter_name:"Nom du filtre",
      filter_cond: "Conditions (Correspond à TOUTES les règles)",
      add_filter:"Ajouter une condition",
      no_filter_message:"Aucun filtre enregistré",
      create_filter_btn:"Créer un filtre personnalisé",
      registred_filter:"Filtres enregistrés",
      placeholder_lb:"Sélectionner...",
      searchPlaceholder_lb:"Rechercher...",
      column_coustomizer_modal:`Personaliser les colonnes`,
      column_coustomizer_modal_message: "Cochez les colonnes à afficher et utilisez les flèches pour modifier leur ordre d'apparition.",
      greeting: "Bonjour, {{name}} !",
      items_count: "Vous avez {{count}} élément | Vous avez {{count}} éléments",
      system_status: "Status Système",
      help_menu: "Aide & Docs",
      available_plugins: "Applications disponibles",
      plugin_0001: "Cliquez sur un module pour charger l'environnement de travail.",
      no_result:"Aucun résultat",
      try_change_search_criteria: "Essayez de modifier vos critères de recherche.",
      search_lb:"Rechercher...",
      preferences_btn:"Préférences",
      filter_categories:"Filtrer par catégorie",
      all_plugins: "Tous les modules",
      today_lb: "Aujourd'hui",
      new_event_lb: "Nouvel événement",
      monday_lb:"LUN",
      tuesday_lb:"MAR",
      wenesday_lb:"MER",
      thursday_lb:"JEU",
      friday_lb:"VEN",
      saturday_lb:"SAM",
      sunday_lb:"DIM",
      day_lb:"Jour",
      week_lb:"Semaine",
      month_lb: "Mois",
      year_lb: "Année",
      action_result:"Résultat de l'opération",
      plugin_open_btn:"Ouvrir",
      plugin_install:"",
      no_specified_organization:"Organisation non spécifiée",
      missing_tenantid:"L'identifiant de l'organisation est obligatoire pour accéder à l'écran de connexion.",
      tenantid:"Identifiant d'organisation",
      formt_address_login:"Format d'adresse attendu",
      goto_connexion_page:"Aller à la connexion",
      multiaccess_organization:"Accès multi-organisation",
      erp_platform_name:"Ogun ERP Platform",
      tenantid_missing:"Le schéma de base de données associé au tenant {{storedTenantId}} n'existe pas. Veuillez créer un schéma portant le même nom que le tenant avant de relancer l'installation.",
      tenantid_missing_title:"Installation impossible : schéma du tenant introuvable.",
      export_title:"Exporter",
      export_sort_instruction: "Sélectionnez et ordonnez les colonnes à inclure dans l&apos;export.",
      export_records_title: "Enregistrements",
      export_format_title:"Format de fichier",
      export_selection: "Sélection",
      export_filter: "Filtrés",
      export_model:"Modèle d&apos;export",
      export_manual_selection:"Sélection manuelle",
      export_save_btn:"Enregistrement...",
      export_sauvegarder_btn:"Sauvegarder le modèle",
      export_save_placeholder:"Nom du modèle (ex: Export comptable)",
      export_available_fields: "Champs disponibles",
      export_add_all:"Tout ajouter",
      export_find_placeholder: "Rechercher un champ ou une clé...",
      update_data_message:"Je veux mettre à jour les données (compatibilité import)",
      no_field_available:"Aucun champ disponible correspondant.",
      export_fields:"Champs à exporter",
      export_remove_all:"Tout retirer",
      export_clicktoleftfield_message:"Cliquez sur des champs à gauche pour composer votre export.",
      export_lines:"ligne(s)",
      export_columns:"colonne(s)",
      export_export_btn:"Exporter",
      export_exporting_btn:"Export en cours..."
    }
  },
  en: {
    translation: {
      unauthorize_action: "Action not authorized",
      dashboard: "Dashboard",
      settings: "Settings",
      logout: "Log out",
      greeting: "Hello, {{name}} !",
      items_count: "You have {{count}} item | You have {{count}} items"
    }
  }
};

i18n
  .use(LanguageDetector) // Détecte automatiquement la langue du navigateur
  .use(initReactI18next) // Passe i18next à react-i18next
  .init({
    resources,
    fallbackLng: 'fr', // Langue par défaut si la langue du navigateur n'est pas trouvée
    debug: false,
    interpolation: {
      escapeValue: false // React protège déjà des XSS
    }
  });

export default i18n;