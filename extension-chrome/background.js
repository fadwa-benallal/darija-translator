// 1. À l'installation de l'extension :
//    on ajoute l'option "Traduire en darija" au menu du clic droit
chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create({
        id: "traduire-darija",
        title: "Traduire en darija",
        contexts: ["selection"]   // l'option apparaît seulement quand du texte est sélectionné
    });
});

// 2. Quand l'utilisateur clique sur "Traduire en darija"
chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId !== "traduire-darija") return;

    // a) ouvrir le panneau latéral à droite
    chrome.sidePanel.open({ windowId: tab.windowId });

    // b) garder le texte sélectionné en mémoire, pour que le panneau le récupère
    chrome.storage.session.set({
        texteSelectionne: info.selectionText,
        date: Date.now()      // pour détecter une nouvelle sélection, même si c'est le même texte
    });
});

// 3. Un clic sur l'icône de l'extension (en haut de Chrome) ouvre aussi le panneau
chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });