const SETUP_DRAFT_KEY = "ogun_setup_wizard_draft_v1"

// Sauvegarde le brouillon sans le mot de passe en clair
export function saveSetupDraft(formData) {
  try {
    const { adminPassword, adminPasswordConfirm, ...safeDraft } = formData
    localStorage.setItem(SETUP_DRAFT_KEY, JSON.stringify(safeDraft))
  } catch (err) {
    console.warn("Impossible d'écrire le brouillon dans localStorage :", err)
  }
}

// Recharge le brouillon au montage du wizard
export function loadSetupDraft() {
  try {
    const raw = localStorage.getItem(SETUP_DRAFT_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch (err) {
    console.warn("Impossible de lire le brouillon depuis localStorage :", err)
    return null
  }
}

// Supprime le brouillon une fois l'installation terminée
export function clearSetupDraft() {
  try {
    localStorage.removeItem(SETUP_DRAFT_KEY)
  } catch (err) {
    console.warn("Impossible de supprimer le brouillon du localStorage :", err)
  }
}