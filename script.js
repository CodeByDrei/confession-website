// ============================================================
// SUPABASE
// ============================================================

const SUPABASE_URL = "https://fkcqiruudgrkvossdjtr.supabase.co";

const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_proRa69j5ixAYcqRjJOFOw_SzRjB15q";

let supabaseClient = null;

if (window.supabase && typeof window.supabase.createClient === "function") {
    supabaseClient = window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_PUBLISHABLE_KEY
    );
}


// ============================================================
// ELEMENTS
// ============================================================

// ACCOUNT HOME
const accountHome = document.getElementById("accountHome");
const createAccountButton = document.getElementById("createAccountButton");
const loginButton = document.getElementById("loginButton");
const guestButton = document.getElementById("guestButton");

// CREATE ACCOUNT
const createAccountScreen = document.getElementById("createAccountScreen");
const createAccountForm = document.getElementById("createAccountForm");
const createUsername = document.getElementById("createUsername");
const createEmail = document.getElementById("createEmail");
const createPassword = document.getElementById("createPassword");
const createAccountSubmit = document.getElementById("createAccountSubmit");
const createAccountStatus = document.getElementById("createAccountStatus");
const createAccountBack = document.getElementById("createAccountBack");

// LOGIN
const loginScreen = document.getElementById("loginScreen");
const loginForm = document.getElementById("loginForm");
const loginEmail = document.getElementById("loginEmail");
const loginPassword = document.getElementById("loginPassword");
const loginSubmit = document.getElementById("loginSubmit");
const loginStatus = document.getElementById("loginStatus");
const loginBack = document.getElementById("loginBack");

// HOME
const homeScreen = document.getElementById("homeScreen");
const menuButton = document.getElementById("menuButton");
const mailButton = document.getElementById("mailButton");
const mailBadge = document.getElementById("mailBadge");
const homeWelcome = document.getElementById("homeWelcome");
const sendConfessionButton = document.getElementById("sendConfessionButton");

// OVERLAY
const overlay = document.getElementById("overlay");

// SIDE MENU
const sideMenu = document.getElementById("sideMenu");
const closeMenuButton = document.getElementById("closeMenuButton");
const sideMenuUsername = document.getElementById("sideMenuUsername");
const accountInfoButton = document.getElementById("accountInfoButton");
const settingsButton = document.getElementById("settingsButton");
const logoutButton = document.getElementById("logoutButton");

// ACCOUNT INFORMATION
const accountInfoPanel = document.getElementById("accountInfoPanel");
const closeAccountInfo = document.getElementById("closeAccountInfo");
const accountInfoUsername = document.getElementById("accountInfoUsername");
const accountInfoEmail = document.getElementById("accountInfoEmail");

// SETTINGS
const settingsPanel = document.getElementById("settingsPanel");
const closeSettings = document.getElementById("closeSettings");

// MAIL
const mailPopup = document.getElementById("mailPopup");
const closeMailButton = document.getElementById("closeMailButton");
const inboxList = document.getElementById("inboxList");
const emptyInbox = document.getElementById("emptyInbox");
const inboxTabs = document.getElementById("inboxTabs");
const mailTitle = document.getElementById("mailTitle");
const emptyIcon = document.getElementById("emptyIcon");
const emptyTitle = document.getElementById("emptyTitle");
const emptyText = document.getElementById("emptyText");

// LETTER VIEWER
const letterViewer = document.getElementById("letterViewer");
const closeLetterViewer = document.getElementById("closeLetterViewer");
const receivedLetter = document.getElementById("receivedLetter");

// WRITING
const writingScreen = document.getElementById("writingScreen");
const writingBackButton = document.getElementById("writingBackButton");
const confessionMessage = document.getElementById("confessionMessage");
const letterCharacterCount = document.getElementById("letterCharacterCount");
const nextDetailsButton = document.getElementById("nextDetailsButton");

// DETAILS
const detailsScreen = document.getElementById("detailsScreen");
const detailsBackButton = document.getElementById("detailsBackButton");
const confessionDetailsForm = document.getElementById("confessionDetailsForm");
const recipientUsername = document.getElementById("recipientUsername");
const senderDisplayName = document.getElementById("senderDisplayName");
const anonymousCheckbox = document.getElementById("anonymousCheckbox");
const sendConfessionSubmit = document.getElementById("sendConfessionSubmit");
const confessionStatus = document.getElementById("confessionStatus");

// GUEST
const guestScreen = document.getElementById("guestScreen");
const guestCreateAccountButton = document.getElementById("guestCreateAccountButton");
const guestBackButton = document.getElementById("guestBackButton");


// ============================================================
// STATE
// ============================================================

let currentUser = null;

let currentTab = "received";
let vaultKey = null;        // Private password key. Lives in memory only.
let pendingStore = null;    // Letter waiting to be stored after unlocking.
let letterMenu = null;
let tabLoadId = 0;


// ============================================================
// HELPER FUNCTIONS
// ============================================================

function hideAllMainScreens() {
    accountHome.classList.add("hidden");
    createAccountScreen.classList.add("hidden");
    loginScreen.classList.add("hidden");
    homeScreen.classList.add("hidden");
    guestScreen.classList.add("hidden");
    writingScreen.classList.add("hidden");
    detailsScreen.classList.add("hidden");
}


// Closes panels only. Does NOT close the background overlay.
function closePanelsOnly() {
    closeLetterMenu();

    sideMenu.classList.remove("visible");

    accountInfoPanel.classList.remove("open");
    accountInfoPanel.classList.add("hidden");

    settingsPanel.classList.remove("open");
    settingsPanel.classList.add("hidden");

    mailPopup.classList.remove("open");
    mailPopup.classList.add("hidden");

    letterViewer.classList.remove("open");
    letterViewer.classList.add("hidden");
}


function closeEverything() {
    closePanelsOnly();
    overlay.classList.remove("visible");
    overlay.classList.add("hidden");
}


function showAccountHome() {
    closeEverything();
    hideAllMainScreens();
    accountHome.classList.remove("hidden");
}


function showCreateAccount() {
    closeEverything();
    hideAllMainScreens();
    createAccountScreen.classList.remove("hidden");
    createAccountStatus.textContent = "";
}


function showLogin() {
    closeEverything();
    hideAllMainScreens();
    loginScreen.classList.remove("hidden");
    loginStatus.textContent = "";
}


function showGuest() {
    closeEverything();
    hideAllMainScreens();
    guestScreen.classList.remove("hidden");
}


function getUsername(user) {
    if (!user) {
        return "there";
    }

    return (
        user.user_metadata?.username ||
        user.email?.split("@")[0] ||
        "there"
    );
}


function updateUserInformation(user) {
    if (!user) {
        return;
    }

    const username = getUsername(user);
    const email = user.email || "No email";

    homeWelcome.textContent = `Welcome back, ${username}.`;
    sideMenuUsername.textContent = `@${username}`;
    accountInfoUsername.textContent = `@${username}`;
    accountInfoEmail.textContent = email;
}


function showHome(user) {
    currentUser = user;

    closeEverything();
    hideAllMainScreens();
    updateUserInformation(user);

    homeScreen.classList.remove("hidden");

    loadUnreadCount();
}


function openOverlay() {
    overlay.classList.remove("hidden");

    requestAnimationFrame(() => {
        overlay.classList.add("visible");
    });
}


function closeOverlay() {
    overlay.classList.remove("visible");

    setTimeout(() => {
        if (!overlay.classList.contains("visible")) {
            overlay.classList.add("hidden");
        }
    }, 300);
}


function openMenu() {
    closePanelsOnly();
    openOverlay();
    sideMenu.classList.add("visible");
}


function closeMenu() {
    sideMenu.classList.remove("visible");
    closeOverlay();
}


// ============================================================
// WRITING + DETAILS SCREENS
// ============================================================

function resetConfessionForm() {
    confessionMessage.value = "";
    recipientUsername.value = "";
    senderDisplayName.value = "";
    anonymousCheckbox.checked = false;
    senderDisplayName.disabled = false;
    confessionStatus.textContent = "";
    updateCharacterCount();
}


function showWritingScreen() {
    closeEverything();
    hideAllMainScreens();
    resetConfessionForm();
    writingScreen.classList.remove("hidden");
    updateCharacterCount();
}


function showDetailsScreen() {
    const message = confessionMessage.value.trim();

    if (!message) {
        confessionMessage.focus();
        return;
    }

    closeEverything();
    hideAllMainScreens();
    detailsScreen.classList.remove("hidden");
}


function updateCharacterCount() {
    letterCharacterCount.textContent =
        `${confessionMessage.value.length} characters`;
}


// ============================================================
// DATABASE — UNREAD COUNT
// ============================================================

async function loadUnreadCount() {

    if (!supabaseClient || !currentUser) {
        mailBadge.classList.add("hidden");
        return;
    }

    try {

        const { count, error } = await supabaseClient
            .from("confessions")
            .select("id", { count: "exact", head: true })
            .eq("recipient_id", currentUser.id)
            .eq("is_read", false)
            .eq("recipient_status", "normal");

        if (error) {
            throw error;
        }

        if (count && count > 0) {
            mailBadge.textContent = count > 99 ? "99+" : count;
            mailBadge.classList.remove("hidden");
        } else {
            mailBadge.classList.add("hidden");
        }

    } catch (error) {
        console.error("Unread count error:", error);
        mailBadge.classList.add("hidden");
    }
}


function formatConfessionDate(timestamp) {

    if (!timestamp) {
        return "";
    }

    const date = new Date(timestamp);

    if (Number.isNaN(date.getTime())) {
        return "";
    }

    return date.toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit"
    });
}


// ============================================================
// INBOX: TABS, 3-DOT MENU, PRIVATE VAULT
// ============================================================

const tabTitles = {
    received: "Received Letters",
    sent: "Letters Sent",
    private: "Private Letters",
    deleted: "Deleted"
};

const emptyStates = {
    received: ["📭", "No letters yet", "When someone sends you a confession, it'll appear here."],
    sent: ["✉️", "Nothing sent yet", "Letters you send to other people will appear here."],
    private: ["🔒", "No private letters", "Use the ⋯ menu on a letter and choose Store."],
    deleted: ["🗑️", "Nothing deleted", "Letters you delete will appear here."]
};

const CONFESSION_COLUMNS =
    "id, sender_id, recipient_id, message, sender_display_name, is_anonymous, is_read, created_at, recipient_username, sender_status, recipient_status";


// ---------- Encryption (runs in the browser) ----------

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

function toB64(buffer) {
    const bytes = new Uint8Array(buffer);
    let binary = "";

    for (let i = 0; i < bytes.length; i++) {
        binary += String.fromCharCode(bytes[i]);
    }

    return btoa(binary);
}

function fromB64(text) {
    return Uint8Array.from(atob(text), c => c.charCodeAt(0));
}

async function deriveVaultKey(password, salt) {

    const baseKey = await crypto.subtle.importKey(
        "raw",
        textEncoder.encode(password),
        "PBKDF2",
        false,
        ["deriveKey"]
    );

    return crypto.subtle.deriveKey(
        { name: "PBKDF2", salt: salt, iterations: 250000, hash: "SHA-256" },
        baseKey,
        { name: "AES-GCM", length: 256 },
        false,
        ["encrypt", "decrypt"]
    );
}

async function encryptText(key, text) {

    const iv = crypto.getRandomValues(new Uint8Array(12));

    const data = await crypto.subtle.encrypt(
        { name: "AES-GCM", iv: iv },
        key,
        textEncoder.encode(text)
    );

    return { iv: toB64(iv), data: toB64(data) };
}

async function decryptText(key, iv, data) {

    const plain = await crypto.subtle.decrypt(
        { name: "AES-GCM", iv: fromB64(iv) },
        key,
        fromB64(data)
    );

    return textDecoder.decode(plain);
}


// ---------- Display helpers ----------

function showEmpty(tab) {
    const [icon, title, text] = emptyStates[tab];

    emptyIcon.textContent = icon;
    emptyTitle.textContent = title;
    emptyText.textContent = text;

    emptyInbox.classList.remove("hidden");
}

function showError(message) {
    emptyIcon.textContent = "⚠️";
    emptyTitle.textContent = "Something went wrong";
    emptyText.textContent = message;

    emptyInbox.classList.remove("hidden");
}

function toLetter(c, tab) {

    const me = currentUser.id;

    // In the Deleted tab, work out which side of the letter is mine.
    const side =
        tab === "received" ? "received"
        : tab === "sent" ? "sent"
        : (c.recipient_id === me && c.recipient_status === "deleted")
            ? "received"
            : "sent";

    const senderName = c.is_anonymous
        ? "Anonymous"
        : (c.sender_display_name || "Someone");

    const toName = `@${c.recipient_username || "someone"}`;

    return {
        id: c.id,
        side: side,
        message: c.message,
        title: side === "received" ? senderName : `To: ${toName}`,
        signature: side === "received" ? `— ${senderName}` : `— You, to ${toName}`,
        isRead: c.is_read,
        createdAt: c.created_at
    };
}


// ---------- Loading tabs ----------

async function loadTab(tab = currentTab) {

    currentTab = tab;

    const myLoad = ++tabLoadId;

    closeLetterMenu();

    inboxTabs.querySelectorAll(".inbox-tab").forEach(button => {
        button.classList.toggle("active", button.dataset.tab === tab);
    });

    mailTitle.textContent = tabTitles[tab];
    inboxList.innerHTML = "";
    emptyInbox.classList.add("hidden");

    if (!supabaseClient || !currentUser) {
        return;
    }

    try {

        if (tab === "private") {
            await loadPrivateTab(myLoad);
            return;
        }

        const me = currentUser.id;

        let query = supabaseClient
            .from("confessions")
            .select(CONFESSION_COLUMNS)
            .order("created_at", { ascending: false });

        if (tab === "received") {
            query = query
                .eq("recipient_id", me)
                .eq("recipient_status", "normal");
        } else if (tab === "sent") {
            query = query
                .eq("sender_id", me)
                .eq("sender_status", "normal");
        } else {
            query = query.or(
                `and(recipient_id.eq.${me},recipient_status.eq.deleted),` +
                `and(sender_id.eq.${me},sender_status.eq.deleted)`
            );
        }

        const { data, error } = await query;

        if (error) {
            throw error;
        }

        // Ignore results if the user already switched to another tab.
        if (myLoad !== tabLoadId) {
            return;
        }

        renderLetters((data || []).map(c => toLetter(c, tab)), tab);

        await loadUnreadCount();

    } catch (error) {
        console.error("Inbox loading error:", error);

        if (myLoad === tabLoadId) {
            showError("Couldn't load your letters right now.");
        }
    }
}


function renderLetters(letters, tab) {

    inboxList.innerHTML = "";

    if (letters.length === 0) {
        showEmpty(tab);
        return;
    }

    emptyInbox.classList.add("hidden");

    letters.forEach(letter => {
        inboxList.appendChild(renderCard(letter, tab));
    });
}


function renderCard(letter, tab) {

    const card = document.createElement("div");

    card.className = "inbox-letter-card";
    card.tabIndex = 0;
    card.setAttribute("role", "button");

    const isUnread = tab === "received" && !letter.isRead;

    if (tab === "received" && letter.isRead) {
        card.classList.add("read");
    }

    const topRow = document.createElement("div");
    topRow.className = "inbox-letter-top";

    const title = document.createElement("span");
    title.className = "inbox-letter-sender";
    title.textContent = letter.title;

    const actions = document.createElement("div");
    actions.className = "inbox-letter-actions";

    if (isUnread) {
        const dot = document.createElement("span");
        dot.className = "inbox-unread-dot";
        actions.appendChild(dot);
    }

    const dotsButton = document.createElement("button");
    dotsButton.type = "button";
    dotsButton.className = "letter-menu-button";
    dotsButton.setAttribute("aria-label", "Letter options");
    dotsButton.textContent = "⋯";

    dotsButton.addEventListener("click", event => {
        event.stopPropagation();
        openLetterMenu(dotsButton, letter, tab);
    });

    actions.appendChild(dotsButton);

    topRow.appendChild(title);
    topRow.appendChild(actions);

    const preview = document.createElement("div");
    preview.className = "inbox-letter-preview";
    preview.textContent =
        letter.message.length > 90
            ? letter.message.slice(0, 90) + "..."
            : letter.message;

    const date = document.createElement("div");
    date.className = "inbox-letter-date";
    date.textContent = formatConfessionDate(letter.createdAt);

    card.appendChild(topRow);
    card.appendChild(preview);
    card.appendChild(date);

    card.addEventListener("click", () => {
        openLetter(letter, tab);
    });

    card.addEventListener("keydown", event => {
        if (event.key === "Enter") {
            openLetter(letter, tab);
        }
    });

    return card;
}


// ---------- 3-dot menu ----------

let letterMenuAnchor = null;

function closeLetterMenu() {
    if (letterMenu) {
        letterMenu.remove();
        letterMenu = null;
    }

    letterMenuAnchor = null;
}

function openLetterMenu(anchor, letter, tab) {

    // Clicking the same ⋯ button again closes its menu.
    if (letterMenu && letterMenuAnchor === anchor) {
        closeLetterMenu();
        return;
    }

    closeLetterMenu();

    letterMenuAnchor = anchor;

    let items;

    if (tab === "deleted") {
        items = [
            ["Restore", "restore", false],
            ["Delete forever", "purge", true]
        ];
    } else if (tab === "private") {
        items = [
            ["Unstore", "unstore", false],
            ["Delete forever", "purgePrivate", true]
        ];
    } else {
        items = [
            ["Store", "store", false],
            ["Delete", "delete", true]
        ];
    }

    letterMenu = document.createElement("div");
    letterMenu.className = "letter-menu";

    items.forEach(([label, action, danger]) => {

        const button = document.createElement("button");
        button.type = "button";
        button.textContent = label;

        if (danger) {
            button.classList.add("danger");
        }

        button.addEventListener("click", event => {
            event.stopPropagation();
            closeLetterMenu();
            runLetterAction(action, letter);
        });

        letterMenu.appendChild(button);
    });

    document.body.appendChild(letterMenu);

    const rect = anchor.getBoundingClientRect();

    letterMenu.style.top = `${rect.bottom + 6}px`;
    letterMenu.style.right = `${window.innerWidth - rect.right}px`;
}

document.addEventListener("click", event => {
    if (letterMenu && !letterMenu.contains(event.target)) {
        closeLetterMenu();
    }
});

mailPopup.addEventListener("scroll", closeLetterMenu);


// ---------- Letter actions ----------

async function setLetterStatus(letter, status) {

    const column =
        letter.side === "received"
            ? "recipient_status"
            : "sender_status";

    const { data, error } = await supabaseClient
        .from("confessions")
        .update({ [column]: status })
        .eq("id", letter.id)
        .select("id");

    if (error) {
        throw error;
    }

    if (!data || data.length === 0) {
        throw new Error("Couldn't update this letter.");
    }
}


async function storeLetterPrivately(letter) {

    const payload = JSON.stringify({
        message: letter.message,
        title: letter.title,
        signature: letter.signature,
        side: letter.side,
        createdAt: letter.createdAt
    });

    const { iv, data } = await encryptText(vaultKey, payload);

    const { error } = await supabaseClient
        .from("private_letters")
        .insert({
            owner_id: currentUser.id,
            original_id: letter.id,
            iv: iv,
            data: data
        });

    if (error) {
        throw error;
    }

    await setLetterStatus(letter, "private");
}


async function runLetterAction(action, letter) {

    try {

        if (action === "delete") {

            await setLetterStatus(letter, "deleted");

        } else if (action === "restore") {

            await setLetterStatus(letter, "normal");

        } else if (action === "purge") {

            if (!confirm("Delete this letter forever? This can't be undone.")) {
                return;
            }

            await setLetterStatus(letter, "purged");

        } else if (action === "store") {

            if (!vaultKey) {
                // Ask for the private password first, then store the letter.
                pendingStore = letter;
                await loadTab("private");
                return;
            }

            await storeLetterPrivately(letter);

        } else if (action === "unstore") {

            if (!letter.originalId) {
                throw new Error("Couldn't find the original letter.");
            }

            // Put the letter back where it was (Received or Sent).
            const column =
                letter.side === "received"
                    ? "recipient_status"
                    : "sender_status";

            const { data: restored, error: restoreError } =
                await supabaseClient
                    .from("confessions")
                    .update({ [column]: "normal" })
                    .eq("id", letter.originalId)
                    .select("id");

            if (restoreError) {
                throw restoreError;
            }

            if (!restored || restored.length === 0) {
                throw new Error("Couldn't restore this letter.");
            }

            // Only remove the private copy after the restore worked.
            const { error: removeError } = await supabaseClient
                .from("private_letters")
                .delete()
                .eq("id", letter.id)
                .eq("owner_id", currentUser.id);

            if (removeError) {
                throw removeError;
            }

            await loadUnreadCount();

        } else if (action === "purgePrivate") {

            if (!confirm("Delete this private letter forever? This can't be undone.")) {
                return;
            }

            const { error } = await supabaseClient
                .from("private_letters")
                .delete()
                .eq("id", letter.id)
                .eq("owner_id", currentUser.id);

            if (error) {
                throw error;
            }
        }

        await loadTab(currentTab);

    } catch (error) {
        console.error("Letter action error:", error);
        alert(error.message || "Something went wrong.");
    }
}


// ---------- Private tab ----------

async function loadPrivateTab(myLoad) {

    if (vaultKey) {
        await renderPrivateLetters(myLoad);
        return;
    }

    const { data, error } = await supabaseClient
        .from("private_vault")
        .select("salt, check_iv, check_data")
        .eq("user_id", currentUser.id)
        .maybeSingle();

    if (error) {
        throw error;
    }

    if (myLoad !== tabLoadId) {
        return;
    }

    renderVaultForm(data);
}


function renderVaultForm(vault) {

    const isNew = !vault;

    let intro;

    if (isNew) {
        intro = "Choose a password only you know. It can't be reset. If you forget it, your private letters can't be recovered.";
    } else {
        intro = "Enter your private password to view your private letters.";
    }

    if (pendingStore) {
        intro = "Unlock your private letters to store this one. " + (isNew ? intro : "");
    }

    // Static text only, so innerHTML is safe here.
    inboxList.innerHTML = `
        <form class="vault-box" id="vaultForm">
            <div class="vault-icon">🔒</div>
            <h3>${isNew ? "Create your private password" : "Unlock your private letters"}</h3>
            <p>${intro}</p>
            <input type="password" id="vaultPassword" placeholder="Private password..." autocomplete="off" required>
            ${isNew ? '<input type="password" id="vaultConfirm" placeholder="Confirm password..." autocomplete="off" required>' : ""}
            <button type="submit">${isNew ? "Create Private Vault" : "Unlock"}</button>
            <p class="form-status" id="vaultStatus"></p>
        </form>
    `;

    const form = document.getElementById("vaultForm");
    const status = document.getElementById("vaultStatus");
    const submit = form.querySelector("button[type=submit]");

    form.addEventListener("submit", async event => {

        event.preventDefault();

        const password = document.getElementById("vaultPassword").value;

        submit.disabled = true;
        status.textContent = "";

        try {

            if (isNew) {

                const confirmValue = document.getElementById("vaultConfirm").value;

                if (password.length < 6) {
                    status.textContent = "Use at least 6 characters.";
                    return;
                }

                if (password !== confirmValue) {
                    status.textContent = "Passwords don't match.";
                    return;
                }

                const salt = crypto.getRandomValues(new Uint8Array(16));
                const key = await deriveVaultKey(password, salt);
                const check = await encryptText(key, "vault-ok");

                const { error } = await supabaseClient
                    .from("private_vault")
                    .insert({
                        user_id: currentUser.id,
                        salt: toB64(salt),
                        check_iv: check.iv,
                        check_data: check.data
                    });

                if (error) {
                    throw error;
                }

                vaultKey = key;

            } else {

                const key = await deriveVaultKey(password, fromB64(vault.salt));

                try {
                    const check = await decryptText(key, vault.check_iv, vault.check_data);

                    if (check !== "vault-ok") {
                        throw new Error("bad");
                    }
                } catch {
                    status.textContent = "Wrong password.";
                    return;
                }

                vaultKey = key;
            }

            if (pendingStore) {
                const letter = pendingStore;
                pendingStore = null;

                try {
                    await storeLetterPrivately(letter);
                } catch (storeError) {
                    console.error("Store letter error:", storeError);
                    alert(
                        "Your private vault is ready, but this letter couldn't be stored: " +
                        (storeError.message || "unknown error")
                    );
                }
            }

            await loadTab("private");

        } catch (error) {
            console.error("Vault error:", error);

            // Vault already exists: show the unlock form instead.
            if (error.code === "23505") {
                await loadTab("private");
                return;
            }

            status.textContent = error.message || "Something went wrong.";
        } finally {
            submit.disabled = false;
        }
    });
}


async function renderPrivateLetters(myLoad) {

    const { data, error } = await supabaseClient
        .from("private_letters")
        .select("id, original_id, iv, data, created_at")
        .eq("owner_id", currentUser.id)
        .order("created_at", { ascending: false });

    if (error) {
        throw error;
    }

    if (myLoad !== tabLoadId) {
        return;
    }

    inboxList.innerHTML = "";

    const lockBar = document.createElement("div");
    lockBar.className = "vault-lock-bar";

    const lockButton = document.createElement("button");
    lockButton.type = "button";
    lockButton.textContent = "🔒 Lock";

    lockButton.addEventListener("click", () => {
        vaultKey = null;
        loadTab("private");
    });

    lockBar.appendChild(lockButton);
    inboxList.appendChild(lockBar);

    let shown = 0;

    for (const row of data || []) {

        try {

            const decrypted = await decryptText(vaultKey, row.iv, row.data);
            const p = JSON.parse(decrypted);

            inboxList.appendChild(
                renderCard({
                    id: row.id,
                    originalId: row.original_id,
                    side: p.side,
                    message: p.message,
                    title: p.title,
                    signature: p.signature,
                    isRead: true,
                    createdAt: p.createdAt || row.created_at
                }, "private")
            );

            shown++;

        } catch (e) {
            console.error("Couldn't decrypt a private letter:", e);
        }
    }

    if (shown === 0) {
        showEmpty("private");
    }
}


// ---------- Letter viewer ----------

async function openLetter(letter, tab) {

    closePanelsOnly();
    openOverlay();

    // textContent (not innerHTML) so messages can't inject HTML.
    letterViewer.querySelector(".letter-label").textContent =
        letter.side === "sent"
            ? "A LETTER YOU SENT"
            : "SOMEONE SENT YOU A CONFESSION";

    receivedLetter.querySelector(".received-letter-message").textContent =
        letter.message;

    receivedLetter.querySelector(".received-letter-sender").textContent =
        letter.signature;

    letterViewer.classList.remove("hidden");

    requestAnimationFrame(() => {
        letterViewer.classList.add("open");
    });

    // Only mark as read when opened from the Received tab.
    if (tab === "received" && !letter.isRead) {

        try {

            const { error } = await supabaseClient
                .from("confessions")
                .update({ is_read: true })
                .eq("id", letter.id)
                .eq("recipient_id", currentUser.id);

            if (error) {
                throw error;
            }

            letter.isRead = true;

            await loadUnreadCount();

        } catch (error) {
            console.error("Mark as read error:", error);
        }
    }
}


// ============================================================
// ACCOUNT NAVIGATION
// ============================================================

createAccountButton.addEventListener("click", showCreateAccount);
loginButton.addEventListener("click", showLogin);
guestButton.addEventListener("click", showGuest);
createAccountBack.addEventListener("click", showAccountHome);
loginBack.addEventListener("click", showAccountHome);
guestBackButton.addEventListener("click", showAccountHome);
guestCreateAccountButton.addEventListener("click", showCreateAccount);


// ============================================================
// CREATE ACCOUNT
// ============================================================

createAccountForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    if (!supabaseClient) {
        createAccountStatus.textContent = "Supabase could not be loaded.";
        return;
    }

    // Usernames are stored in lowercase so recipient searches are consistent.
    const username = createUsername.value
        .trim()
        .replace(/^@/, "")
        .toLowerCase();

    const email = createEmail.value.trim();
    const password = createPassword.value;

    if (!username || !email || !password) {
        createAccountStatus.textContent = "Please fill in all fields.";
        return;
    }

    if (username.length < 3) {
        createAccountStatus.textContent = "Username must be at least 3 characters.";
        return;
    }

    if (password.length < 6) {
        createAccountStatus.textContent = "Password must be at least 6 characters.";
        return;
    }

    createAccountSubmit.disabled = true;
    createAccountSubmit.textContent = "Creating Account...";
    createAccountStatus.textContent = "";

    try {

        const { data, error } = await supabaseClient.auth.signUp({
            email: email,
            password: password,
            options: {
                data: { username: username }
            }
        });

        if (error) {
            throw error;
        }

        // If email confirmation is off, a session is returned immediately.
        if (data.session && data.user) {

            showHome(data.user);

        } else {

            createAccountStatus.textContent =
                "Account created! Check your email to confirm your account, then log in.";

            createAccountForm.reset();
        }

    } catch (error) {

        console.error("Create account error:", error);

        createAccountStatus.textContent =
            error.message ||
            "Something went wrong while creating your account.";

    } finally {

        createAccountSubmit.disabled = false;
        createAccountSubmit.textContent = "Create Account 💌";
    }
});


// ============================================================
// LOGIN
// ============================================================

loginForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    if (!supabaseClient) {
        loginStatus.textContent = "Supabase could not be loaded.";
        return;
    }

    const email = loginEmail.value.trim();
    const password = loginPassword.value;

    if (!email || !password) {
        loginStatus.textContent = "Please enter your email and password.";
        return;
    }

    loginSubmit.disabled = true;
    loginSubmit.textContent = "Logging In...";
    loginStatus.textContent = "";

    try {

        const { data, error } = await supabaseClient.auth.signInWithPassword({
            email: email,
            password: password
        });

        if (error) {
            throw error;
        }

        if (data.session && data.user) {
            showHome(data.user);
        } else {
            loginStatus.textContent = "Login succeeded, but no session was returned.";
        }

    } catch (error) {

        console.error("Login error:", error);

        loginStatus.textContent =
            error.message || "Incorrect email or password.";

    } finally {

        loginSubmit.disabled = false;
        loginSubmit.textContent = "Log In 💌";
    }
});


// ============================================================
// HOME MENU
// ============================================================

menuButton.addEventListener("click", openMenu);
closeMenuButton.addEventListener("click", closeMenu);

overlay.addEventListener("click", closeEverything);


// ============================================================
// ACCOUNT INFORMATION
// ============================================================

accountInfoButton.addEventListener("click", () => {

    sideMenu.classList.remove("visible");
    accountInfoPanel.classList.remove("hidden");

    requestAnimationFrame(() => {
        accountInfoPanel.classList.add("open");
    });
});

closeAccountInfo.addEventListener("click", () => {

    accountInfoPanel.classList.remove("open");
    accountInfoPanel.classList.add("hidden");

    closeOverlay();
});


// ============================================================
// SETTINGS
// ============================================================

settingsButton.addEventListener("click", () => {

    sideMenu.classList.remove("visible");
    settingsPanel.classList.remove("hidden");

    requestAnimationFrame(() => {
        settingsPanel.classList.add("open");
    });
});

closeSettings.addEventListener("click", () => {

    settingsPanel.classList.remove("open");
    settingsPanel.classList.add("hidden");

    closeOverlay();
});


// ============================================================
// LOGOUT
// ============================================================

logoutButton.addEventListener("click", async () => {

    if (!supabaseClient) {
        showAccountHome();
        return;
    }

    logoutButton.disabled = true;

    try {

        const { error } = await supabaseClient.auth.signOut();

        if (error) {
            throw error;
        }

        currentUser = null;

        // Forget the private password and reset the inbox.
        vaultKey = null;
        pendingStore = null;
        currentTab = "received";

        logoutButton.disabled = false;

        showAccountHome();

    } catch (error) {

        console.error("Logout error:", error);

        logoutButton.disabled = false;
    }
});


// ============================================================
// INBOX
// ============================================================

mailButton.addEventListener("click", async () => {

    closePanelsOnly();
    openOverlay();

    mailPopup.classList.remove("hidden");

    requestAnimationFrame(() => {
        mailPopup.classList.add("open");
    });

    await loadTab(currentTab);
});

closeMailButton.addEventListener("click", () => {

    mailPopup.classList.remove("open");
    mailPopup.classList.add("hidden");

    closeOverlay();
});

inboxTabs.addEventListener("click", event => {

    const tab = event.target.closest(".inbox-tab");

    if (tab) {
        loadTab(tab.dataset.tab);
    }
});


// ============================================================
// LETTER VIEWER
// ============================================================

function closeViewer() {

    letterViewer.classList.remove("open");
    letterViewer.classList.add("hidden");

    closeOverlay();
}

closeLetterViewer.addEventListener("click", closeViewer);

// Clicking outside the paper closes the letter.
letterViewer.addEventListener("click", event => {

    if (event.target === letterViewer) {
        closeViewer();
    }
});


// ============================================================
// SEND CONFESSION
// ============================================================

sendConfessionButton.addEventListener("click", showWritingScreen);

writingBackButton.addEventListener("click", () => {
    showHome(currentUser);
});

confessionMessage.addEventListener("input", updateCharacterCount);

nextDetailsButton.addEventListener("click", showDetailsScreen);


// ============================================================
// DETAILS
// ============================================================

detailsBackButton.addEventListener("click", () => {
    detailsScreen.classList.add("hidden");
    writingScreen.classList.remove("hidden");
});

anonymousCheckbox.addEventListener("change", () => {

    if (anonymousCheckbox.checked) {
        senderDisplayName.value = "Anonymous";
        senderDisplayName.disabled = true;
    } else {
        senderDisplayName.value = "";
        senderDisplayName.disabled = false;
    }
});


// ============================================================
// SEND CONFESSION TO DATABASE
// ============================================================

confessionDetailsForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    if (!supabaseClient || !currentUser) {
        confessionStatus.textContent = "You need to be logged in to send a confession.";
        return;
    }

    const message = confessionMessage.value.trim();

    const recipient = recipientUsername.value
        .trim()
        .replace(/^@/, "")
        .toLowerCase();

    const displayName = senderDisplayName.value.trim();

    if (!message) {
        confessionStatus.textContent = "Your confession is empty.";
        return;
    }

    if (!recipient) {
        confessionStatus.textContent = "Please enter the recipient's username.";
        recipientUsername.focus();
        return;
    }

    if (!displayName) {
        confessionStatus.textContent = "Please enter a display name.";
        senderDisplayName.focus();
        return;
    }

    sendConfessionSubmit.disabled = true;
    sendConfessionSubmit.textContent = "Sending Letter...";
    confessionStatus.textContent = "";

    try {

        // Find the recipient by username.
        const { data: recipientProfile, error: recipientError } =
            await supabaseClient
                .from("profiles")
                .select("id, username")
                .eq("username", recipient)
                .maybeSingle();

        if (recipientError) {
            throw recipientError;
        }

        if (!recipientProfile) {
            confessionStatus.textContent = "That username doesn't exist.";
            recipientUsername.focus();
            return;
        }

        // Prevent sending to yourself.
        if (recipientProfile.id === currentUser.id) {
            confessionStatus.textContent = "You can't send a confession to yourself.";
            return;
        }

        // Insert the confession.
        const { error: sendError } = await supabaseClient
            .from("confessions")
            .insert({
                sender_id: currentUser.id,
                recipient_id: recipientProfile.id,
                recipient_username: recipientProfile.username,
                message: message,
                sender_display_name: displayName,
                is_anonymous: anonymousCheckbox.checked
            });

        if (sendError) {
            throw sendError;
        }

        confessionStatus.textContent = "Confession sent! 💌";
        sendConfessionSubmit.textContent = "Sent! 💌";

        await new Promise(resolve => setTimeout(resolve, 1000));

        resetConfessionForm();
        showHome(currentUser);

    } catch (error) {

        console.error("Send confession error:", error);

        confessionStatus.textContent =
            error.message ||
            "Something went wrong while sending your confession.";

    } finally {

        sendConfessionSubmit.disabled = false;
        sendConfessionSubmit.textContent = "Send Confession 💌";
    }
});


// ============================================================
// SESSION CHECK
// ============================================================

async function checkExistingSession() {

    if (!supabaseClient) {
        console.error("Supabase client was not initialized.");
        showAccountHome();
        return;
    }

    try {

        const { data, error } = await supabaseClient.auth.getSession();

        if (error) {
            throw error;
        }

        const session = data.session;

        if (session && session.user) {
            showHome(session.user);
        } else {
            showAccountHome();
        }

    } catch (error) {
        console.error("Session check error:", error);
        showAccountHome();
    }
}


// ============================================================
// AUTH STATE LISTENER
// ============================================================

if (supabaseClient) {

    supabaseClient.auth.onAuthStateChange((event, session) => {

        console.log("Auth event:", event);

        if (session && session.user) {
            currentUser = session.user;
        }
    });
}


// ============================================================
// INITIALIZE
// ============================================================

document.addEventListener("DOMContentLoaded", () => {

    updateCharacterCount();

    checkExistingSession();
});
