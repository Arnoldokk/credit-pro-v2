/**
 * CRÉDIT PRO - Application Logic
 * Marché Ivoirien & Zone UEMOA (FCFA)
 * Typographie ARIAL | Palette Noir & Blanc | Zéro Emoji
 */

// =============================================================================
// GLOBAL STATE
// =============================================================================
const STATE = {
    currentView: 'public', // 'public' | 'client' | 'admin'
    currentUser: null,     // { name, phone, city, category, role }
    authMode: 'signup',    // 'signup' | 'login'
    selectedAuthCategory: 'entrepreneur', // 'entrepreneur' | 'salarie'

    // Public simulation parameters
    publicSimulation: {
        amount: 2500000,
        durationMonths: 18,
        rateType: 'microfinance_standard',
        annualRate: 18.0,
        insuranceRate: 2.5,
        monthlyPayment: 0,
        totalInterest: 0,
        fees: 0,
        totalCost: 0
    },

    // Client portal simulation
    clientSimulation: {
        amount: 2500000,
        durationMonths: 18,
        rateType: 'microfinance_standard',
        annualRate: 18.0,
        insuranceRate: 2.5,
        monthlyPayment: 0,
        totalInterest: 0,
        fees: 0,
        totalCost: 0,
        schedule: []
    },

    // Transactions (Carnet de caisse client)
    transactions: [],

    // Scoring State
    score: {
        total: 72,
        capacity: 20,
        seniority: 18,
        guarantee: 16,
        savings: 18,
        level: 'FORT',
        recommendations: []
    },

    // Registered Leads (Admin Pipeline)
    leads: [],

    // Current Pending Submission
    currentDossier: {
        ref: 'CP-2026-0842',
        applicantName: 'Jean-Marc Kouamé',
        phone: '+225 07 48 92 10 33',
        city: 'Abidjan - Treichville',
        activity: 'Commerce de tissus & pagnes',
        category: 'entrepreneur',
        requestedAmount: 2500000,
        targetDuration: 18,
        partner: 'ADVANS CI',
        monthlyRevenue: 1450000,
        repayCapacity: 320000,
        scoreVal: 72,
        isPaid: false,
        feeAmount: 10000,
        status: 'En étude'
    }
};

// Admin Credentials
const ADMIN_CREDENTIALS = {
    username: 'admin@creditpro.ci',
    altUsername: 'ADMIN-CP',
    password: 'Admin2026!'
};

// =============================================================================
// INITIALIZATION
// =============================================================================
document.addEventListener('DOMContentLoaded', () => {
    // Set default transaction date
    const today = new Date().toISOString().split('T')[0];
    const txDateInput = document.getElementById('txDate');
    if (txDateInput) txDateInput.value = today;

    // Load persisted state
    loadStateFromStorage();
    if (STATE.leads.length === 0) {
        initSampleLeads();
    }

    // Default view: Public Landing Page
    navigateToPublicHome();
    updatePublicSimulation();
    initQuiz();
});

// =============================================================================
// ROUTING & VIEW CONTROLLER
// =============================================================================
function navigateToPublicHome() {
    STATE.currentView = 'public';

    document.getElementById('viewPublicLanding').classList.add('active');
    document.getElementById('viewClientPortal').classList.remove('active');
    document.getElementById('viewAdminPortal').classList.remove('active');

    document.getElementById('headerPublicControls').style.display = 'flex';
    document.getElementById('headerClientControls').style.display = 'none';
    document.getElementById('headerAdminControls').style.display = 'none';
    document.getElementById('clientNavBar').style.display = 'none';

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function showClientPortal() {
    STATE.currentView = 'client';

    document.getElementById('viewPublicLanding').classList.remove('active');
    document.getElementById('viewClientPortal').classList.add('active');
    document.getElementById('viewAdminPortal').classList.remove('active');

    document.getElementById('headerPublicControls').style.display = 'none';
    document.getElementById('headerClientControls').style.display = 'flex';
    document.getElementById('headerAdminControls').style.display = 'none';
    document.getElementById('clientNavBar').style.display = 'block';

    // Update User Info in Header & Portal
    const u = STATE.currentUser || { name: 'Client Crédit Pro', phone: '+225 07 00 00 00', category: 'entrepreneur', city: 'Abidjan' };
    document.getElementById('sessionUserName').textContent = u.name;
    document.getElementById('sessionProfileBadge').textContent = u.category === 'entrepreneur' ? 'Entrepreneur / Commerçant' : 'Salarié / Fonctionnaire';

    document.getElementById('portalCategoryPill').textContent = u.category === 'entrepreneur' ? 'ESPACE CLIENT &bull; ENTREPRENEUR / COMMERÇANT' : 'ESPACE CLIENT &bull; SALARIÉ / FONCTIONNAIRE';
    document.getElementById('portalWelcomeTitle').textContent = `Bienvenue, ${u.name}`;
    document.getElementById('profileDetailName').textContent = u.name;
    document.getElementById('profileDetailPhone').textContent = u.phone;
    document.getElementById('profileDetailCat').textContent = u.category === 'entrepreneur' ? 'Entrepreneur / Secteur Informel' : 'Salarié / Fonctionnaire';
    document.getElementById('profileDetailCity').textContent = u.city || 'Abidjan';

    // Prepopulate submission form with user info
    const subNom = document.getElementById('subNom');
    const subPhone = document.getElementById('subPhone');
    const subCity = document.getElementById('subCity');
    if (subNom) subNom.value = u.name;
    if (subPhone) subPhone.value = u.phone;
    if (subCity && u.city) subCity.value = u.city;

    // Load initial demo transactions if empty
    if (STATE.transactions.length === 0) {
        if (u.category === 'entrepreneur') {
            loadDemoCashbook('commercant_treichville', false);
        } else {
            loadDemoCashbook('fonctionnaire_cocody', false);
        }
    }

    updateCategoryOptions();
    updateClientSimulation();
    calculateScore();
    renderTransactions();
    showClientTab('tab-client-dashboard');
}

function showAdminPortal() {
    STATE.currentView = 'admin';

    document.getElementById('viewPublicLanding').classList.remove('active');
    document.getElementById('viewClientPortal').classList.remove('active');
    document.getElementById('viewAdminPortal').classList.add('active');

    document.getElementById('headerPublicControls').style.display = 'none';
    document.getElementById('headerClientControls').style.display = 'none';
    document.getElementById('headerAdminControls').style.display = 'flex';
    document.getElementById('clientNavBar').style.display = 'none';

    renderAdminKPIs();
    renderAdminLeads();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function logout() {
    STATE.currentUser = null;
    saveStateToStorage();
    navigateToPublicHome();
    showToast('Déconnexion effectuée avec succès.');
}

function showClientTab(tabId) {
    document.querySelectorAll('#viewClientPortal .content-tab').forEach(tab => {
        tab.classList.remove('active');
    });
    const target = document.getElementById(tabId);
    if (target) target.classList.add('active');

    // Update Nav bar buttons
    document.querySelectorAll('#clientNavBar .nav-item').forEach(btn => {
        btn.classList.remove('active');
        if (btn.getAttribute('onclick') && btn.getAttribute('onclick').includes(tabId)) {
            btn.classList.add('active');
        }
    });

    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// =============================================================================
// AUTHENTICATION CONTROLLER (CLIENT & ADMIN)
// =============================================================================
function openClientAuthModal(mode = 'signup', preselectedCategory = 'entrepreneur') {
    STATE.authMode = mode;
    setAuthMode(mode);
    selectAuthProfile(preselectedCategory);
    openModal('modalClientAuth');
}

function setAuthMode(mode) {
    STATE.authMode = mode;
    const btnSignup = document.getElementById('btnAuthTabSignup');
    const btnLogin = document.getElementById('btnAuthTabLogin');
    const groupProfile = document.getElementById('groupProfileSelection');
    const groupName = document.getElementById('groupFullName');
    const groupCity = document.getElementById('groupCity');
    const btnSubmit = document.getElementById('btnSubmitAuth');
    const modalTitle = document.getElementById('authModalTitle');

    if (mode === 'signup') {
        btnSignup.classList.add('active');
        btnLogin.classList.remove('active');
        groupProfile.style.display = 'block';
        groupName.style.display = 'block';
        groupCity.style.display = 'block';
        btnSubmit.textContent = 'Créer mon Compte & Accéder à mon Espace';
        modalTitle.textContent = 'Créer votre Compte Client';
    } else {
        btnLogin.classList.add('active');
        btnSignup.classList.remove('active');
        groupProfile.style.display = 'none';
        groupName.style.display = 'none';
        groupCity.style.display = 'none';
        btnSubmit.textContent = 'Se Connecter à mon Espace Client';
        modalTitle.textContent = 'Connexion à votre Compte Client';
    }
}

function selectAuthProfile(category) {
    STATE.selectedAuthCategory = category;
    const optEnt = document.getElementById('authOptEntrepreneur');
    const optSal = document.getElementById('authOptSalarie');

    if (category === 'entrepreneur') {
        if (optEnt) optEnt.classList.add('active');
        if (optSal) optSal.classList.remove('active');
        document.querySelector('input[name="authCategory"][value="entrepreneur"]').checked = true;
    } else {
        if (optEnt) optEnt.classList.remove('active');
        if (optSal) optSal.classList.add('active');
        document.querySelector('input[name="authCategory"][value="salarie"]').checked = true;
    }
}

function handleClientAuth(event) {
    event.preventDefault();
    const phone = document.getElementById('authPhone').value.trim();
    const password = document.getElementById('authPassword').value.trim();

    if (!phone || !password) {
        showToast('Veuillez renseigner vos identifiants.');
        return;
    }

    if (STATE.authMode === 'signup') {
        const name = document.getElementById('authName').value.trim() || 'Client Crédit Pro';
        const city = document.getElementById('authCity').value;
        const category = STATE.selectedAuthCategory;

        STATE.currentUser = {
            name,
            phone,
            city,
            category,
            role: 'client'
        };

        saveStateToStorage();
        closeModal('modalClientAuth');
        showClientPortal();
        showToast(`Bienvenue ${name} ! Votre portail ${category === 'entrepreneur' ? 'Entrepreneur' : 'Salarié'} est prêt.`);
    } else {
        // Simple client login simulation
        STATE.currentUser = {
            name: 'Kouamé Jean-Marc',
            phone: phone,
            city: 'Abidjan - Treichville',
            category: STATE.selectedAuthCategory || 'entrepreneur',
            role: 'client'
        };

        saveStateToStorage();
        closeModal('modalClientAuth');
        showClientPortal();
        showToast('Connexion réussie à votre Espace Client.');
    }
}

function handleAdminAuth(event) {
    event.preventDefault();
    const idInput = document.getElementById('adminEmail').value.trim();
    const passInput = document.getElementById('adminPassword').value.trim();

    const isMatch = (idInput === ADMIN_CREDENTIALS.username || idInput === ADMIN_CREDENTIALS.altUsername) && passInput === ADMIN_CREDENTIALS.password;

    if (isMatch) {
        closeModal('modalAdminAuth');
        showAdminPortal();
        showToast('Accès Administrateur déverrouillé avec succès.');
    } else {
        showToast('Identifiant ou mot de passe administrateur incorrect.');
    }
}

// =============================================================================
// PUBLIC LOAN SIMULATOR ENGINE (FCFA / XOF)
// =============================================================================
function onPublicRateTypeChange() {
    const typeSelect = document.getElementById('pubSimType');
    const customGroup = document.getElementById('pubCustomRateGroup');
    const selected = typeSelect.value;

    if (selected === 'custom') {
        customGroup.style.display = 'block';
    } else {
        customGroup.style.display = 'none';
        if (selected === 'microfinance_standard') {
            STATE.publicSimulation.annualRate = 18.0;
        } else if (selected === 'banque_commerciale') {
            STATE.publicSimulation.annualRate = 9.5;
        } else if (selected === 'micro_credit_express') {
            STATE.publicSimulation.annualRate = 24.0;
        }
    }
    updatePublicSimulation();
}

function updatePublicSimulation() {
    const amountInput = document.getElementById('pubSimAmount');
    const durationInput = document.getElementById('pubSimDuration');
    const simType = document.getElementById('pubSimType').value;
    const insuranceInput = document.getElementById('pubSimInsurance');

    if (!amountInput || !durationInput) return;

    const amount = parseFloat(amountInput.value);
    const durationMonths = parseInt(durationInput.value, 10);
    let annualRate = STATE.publicSimulation.annualRate;

    if (simType === 'custom') {
        const customRateInput = document.getElementById('pubSimCustomRate');
        annualRate = parseFloat(customRateInput.value) || 15.0;
    } else if (simType === 'microfinance_standard') {
        annualRate = 18.0;
    } else if (simType === 'banque_commerciale') {
        annualRate = 9.5;
    } else if (simType === 'micro_credit_express') {
        annualRate = 24.0;
    }

    const insuranceRate = parseFloat(insuranceInput ? insuranceInput.value : 2.5) || 2.5;

    // Display values
    document.getElementById('pubSimAmountDisplay').textContent = formatFCFA(amount);
    document.getElementById('pubSimDurationDisplay').textContent = `${durationMonths} mois (${(durationMonths / 12).toFixed(1)} an${durationMonths >= 24 ? 's' : ''})`;

    const monthlyRate = (annualRate / 100) / 12;
    let monthlyPayment = 0;

    if (monthlyRate > 0) {
        monthlyPayment = (amount * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -durationMonths));
    } else {
        monthlyPayment = amount / durationMonths;
    }

    const totalRepaid = monthlyPayment * durationMonths;
    const totalInterest = totalRepaid - amount;
    const feesAndInsurance = amount * (insuranceRate / 100);
    const totalCost = totalInterest + feesAndInsurance;

    // Update DOM
    document.getElementById('pubResMonthlyPayment').textContent = formatFCFA(Math.round(monthlyPayment));
    document.getElementById('pubResPrincipal').textContent = formatFCFA(amount);
    document.getElementById('pubResTotalInterest').textContent = formatFCFA(Math.round(totalInterest));
    document.getElementById('pubResFees').textContent = formatFCFA(Math.round(feesAndInsurance));
    document.getElementById('pubResTotalCost').textContent = formatFCFA(Math.round(totalCost));

    // Store in public state
    STATE.publicSimulation = {
        amount,
        durationMonths,
        rateType: simType,
        annualRate,
        insuranceRate,
        monthlyPayment,
        totalInterest,
        fees: feesAndInsurance,
        totalCost
    };
}

function loadPublicSimPreset(amount, months, type) {
    document.getElementById('pubSimAmount').value = amount;
    document.getElementById('pubSimDuration').value = months;
    document.getElementById('pubSimType').value = type;
    onPublicRateTypeChange();
    showToast(`Simulation : ${formatFCFA(amount)} sur ${months} mois`);
}

// =============================================================================
// CLIENT PORTAL SIMULATOR ENGINE
// =============================================================================
function onClientRateTypeChange() {
    const typeSelect = document.getElementById('clientSimType');
    const customGroup = document.getElementById('clientCustomRateGroup');
    const selected = typeSelect.value;

    if (selected === 'custom') {
        customGroup.style.display = 'block';
    } else {
        customGroup.style.display = 'none';
        if (selected === 'microfinance_standard') {
            STATE.clientSimulation.annualRate = 18.0;
        } else if (selected === 'banque_commerciale') {
            STATE.clientSimulation.annualRate = 9.5;
        } else if (selected === 'micro_credit_express') {
            STATE.clientSimulation.annualRate = 24.0;
        }
    }
    updateClientSimulation();
}

function updateClientSimulation() {
    const amountInput = document.getElementById('clientSimAmount');
    const durationInput = document.getElementById('clientSimDuration');
    const simType = document.getElementById('clientSimType').value;
    const insuranceInput = document.getElementById('clientSimInsurance');

    if (!amountInput || !durationInput) return;

    const amount = parseFloat(amountInput.value);
    const durationMonths = parseInt(durationInput.value, 10);
    let annualRate = STATE.clientSimulation.annualRate;

    if (simType === 'custom') {
        const customRateInput = document.getElementById('clientSimCustomRate');
        annualRate = parseFloat(customRateInput.value) || 15.0;
    } else if (simType === 'microfinance_standard') {
        annualRate = 18.0;
    } else if (simType === 'banque_commerciale') {
        annualRate = 9.5;
    } else if (simType === 'micro_credit_express') {
        annualRate = 24.0;
    }

    const insuranceRate = parseFloat(insuranceInput ? insuranceInput.value : 2.5) || 2.5;

    document.getElementById('clientSimAmountDisplay').textContent = formatFCFA(amount);
    document.getElementById('clientSimDurationDisplay').textContent = `${durationMonths} mois (${(durationMonths / 12).toFixed(1)} an${durationMonths >= 24 ? 's' : ''})`;

    const monthlyRate = (annualRate / 100) / 12;
    let monthlyPayment = 0;

    if (monthlyRate > 0) {
        monthlyPayment = (amount * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -durationMonths));
    } else {
        monthlyPayment = amount / durationMonths;
    }

    const totalRepaid = monthlyPayment * durationMonths;
    const totalInterest = totalRepaid - amount;
    const feesAndInsurance = amount * (insuranceRate / 100);
    const totalCost = totalInterest + feesAndInsurance;

    // Build Amortization Schedule
    const schedule = [];
    let remainingPrincipal = amount;

    for (let m = 1; m <= durationMonths; m++) {
        const interestPart = remainingPrincipal * monthlyRate;
        const principalPart = monthlyPayment - interestPart;
        remainingPrincipal -= principalPart;

        schedule.push({
            month: m,
            payment: monthlyPayment,
            principalPart: principalPart,
            interestPart: interestPart,
            remainingPrincipal: remainingPrincipal > 0 ? remainingPrincipal : 0
        });
    }

    STATE.clientSimulation = {
        amount,
        durationMonths,
        rateType: simType,
        annualRate,
        insuranceRate,
        monthlyPayment,
        totalInterest,
        fees: feesAndInsurance,
        totalCost,
        schedule
    };

    document.getElementById('clientResMonthlyPayment').textContent = formatFCFA(Math.round(monthlyPayment));
    document.getElementById('clientResPrincipal').textContent = formatFCFA(amount);
    document.getElementById('clientResTotalInterest').textContent = formatFCFA(Math.round(totalInterest));
    document.getElementById('clientResFees').textContent = formatFCFA(Math.round(feesAndInsurance));
    document.getElementById('clientResTotalCost').textContent = formatFCFA(Math.round(totalCost));

    renderClientAmortizationTable();
    checkClientSimulationViability(monthlyPayment);
}

function checkClientSimulationViability(monthlyPayment) {
    const indicator = document.getElementById('clientViabilityIndicator');
    const title = document.getElementById('clientViabilityTitle');
    const text = document.getElementById('clientViabilityText');

    const metrics = calculateCashflowMetrics();
    const monthlyCashflow = metrics.netProfit;

    if (monthlyCashflow <= 0) {
        indicator.style.background = '#888888';
        title.textContent = 'En attente de flux dans le Carnet de Caisse';
        text.textContent = 'Enregistrez vos recettes dans l\'onglet Carnet de Caisse pour vérifier votre taux d\'effort.';
        return;
    }

    const debtRatio = (monthlyPayment / monthlyCashflow) * 100;

    if (debtRatio <= 33) {
        indicator.style.background = '#000000';
        title.textContent = `Excellent Ratio de Soutenabilité (${debtRatio.toFixed(1)}%)`;
        text.textContent = `Votre mensualité (${formatFCFA(Math.round(monthlyPayment))}) respecte la règle prudentielle des 33% de vos bénéfices nets (${formatFCFA(monthlyCashflow)}).`;
    } else if (debtRatio <= 45) {
        indicator.style.background = '#444444';
        title.textContent = `Taux d'Endettement Modéré (${debtRatio.toFixed(1)}%)`;
        text.textContent = `La mensualité représente entre 33% et 45% de vos flux. Une garantie alternative ou caution sera demandée.`;
    } else {
        indicator.style.background = '#777777';
        title.textContent = `Charge Excessif (${debtRatio.toFixed(1)}%)`;
        text.textContent = `Attention : la mensualité dépasse 45% de votre trésorerie. Réduisez le montant ou augmentez la durée.`;
    }
}

function toggleClientAmortizationTable() {
    const wrapper = document.getElementById('clientAmortizationWrapper');
    const textSpan = document.getElementById('toggleClientAmortText');
    if (wrapper.style.display === 'none') {
        wrapper.style.display = 'block';
        textSpan.textContent = 'Masquer l\'Échéancier';
        wrapper.scrollIntoView({ behavior: 'smooth' });
    } else {
        wrapper.style.display = 'none';
        textSpan.textContent = 'Afficher l\'Échéancier';
    }
}

function renderClientAmortizationTable() {
    const tbody = document.getElementById('clientAmortizationTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';

    STATE.clientSimulation.schedule.forEach(row => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>Mois ${row.month}</strong></td>
            <td>${formatFCFA(Math.round(row.payment))}</td>
            <td>${formatFCFA(Math.round(row.principalPart))}</td>
            <td>${formatFCFA(Math.round(row.interestPart))}</td>
            <td><strong>${formatFCFA(Math.round(row.remainingPrincipal))}</strong></td>
        `;
        tbody.appendChild(tr);
    });
}

function exportAmortizationCSV() {
    let csv = 'Mois;Mensualite (FCFA);Part Capital (FCFA);Part Interets (FCFA);Capital Restant Du (FCFA)\n';
    STATE.clientSimulation.schedule.forEach(r => {
        csv += `${r.month};${Math.round(r.payment)};${Math.round(r.principalPart)};${Math.round(r.interestPart)};${Math.round(r.remainingPrincipal)}\n`;
    });
    downloadCSV(csv, `Echeancier_CreditPro_${STATE.clientSimulation.amount}FCFA.csv`);
    showToast('Échéancier téléchargé avec succès');
}

function applySimToClientDossier() {
    const subAmount = document.getElementById('subRequestedAmount');
    const subDuration = document.getElementById('subTargetDuration');
    if (subAmount) subAmount.value = STATE.clientSimulation.amount;
    if (subDuration) subDuration.value = STATE.clientSimulation.durationMonths;

    showClientTab('tab-client-submission');
    showToast('Paramètres de prêt appliqués à la soumission');
}

// =============================================================================
// CASHBOOK & BUDGET ENGINE
// =============================================================================
const CATEGORIES = {
    income: [
        'Ventes journalières / Recettes boutique',
        'Prestations de services / Honoraires',
        'Courses transport / VTC / Gbaka',
        'Salaire net ou État d\'émargement',
        'Rentes locatives / Autres revenus'
    ],
    expense: [
        'Achats de marchandises / Stocks',
        'Loyer commercial ou d\'habitation',
        'Factures CIE (Électricité) / SODECI (Eau)',
        'Carburant & Transport logistique',
        'Cotisation Tontine / Épargne',
        'Alimentation & Charges familiales',
        'Frais de scolarité & Santé'
    ]
};

function updateCategoryOptions() {
    const txTypeEl = document.getElementById('txType');
    const catSelect = document.getElementById('txCategory');
    if (!catSelect || !txTypeEl) return;

    catSelect.innerHTML = '';
    const list = txTypeEl.value === 'income' ? CATEGORIES.income : CATEGORIES.expense;
    list.forEach(item => {
        const opt = document.createElement('option');
        opt.value = item;
        opt.textContent = item;
        catSelect.appendChild(opt);
    });
}

function handleAddTransaction(event) {
    event.preventDefault();
    const type = document.getElementById('txType').value;
    const description = document.getElementById('txDescription').value.trim();
    const amount = parseFloat(document.getElementById('txAmount').value);
    const category = document.getElementById('txCategory').value;
    const date = document.getElementById('txDate').value;

    if (!description || isNaN(amount) || amount <= 0 || !date) {
        showToast('Veuillez remplir tous les champs obligatoires.');
        return;
    }

    const newTx = {
        id: Date.now().toString(),
        type,
        description,
        amount,
        category,
        date
    };

    STATE.transactions.unshift(newTx);
    saveStateToStorage();

    document.getElementById('txDescription').value = '';
    document.getElementById('txAmount').value = '';

    renderTransactions();
    calculateScore();
    updateClientSimulation();
    updateDashboardMetrics();
    showToast(`Opération ajoutée : ${formatFCFA(amount)}`);
}

function deleteTransaction(id) {
    STATE.transactions = STATE.transactions.filter(t => t.id !== id);
    saveStateToStorage();
    renderTransactions();
    calculateScore();
    updateClientSimulation();
    updateDashboardMetrics();
    showToast('Opération supprimée du carnet');
}

function calculateCashflowMetrics() {
    let totalIncome = 0;
    let totalExpense = 0;
    let incomeCount = 0;
    let expenseCount = 0;

    STATE.transactions.forEach(tx => {
        if (tx.type === 'income') {
            totalIncome += tx.amount;
            incomeCount++;
        } else {
            totalExpense += tx.amount;
            expenseCount++;
        }
    });

    const netProfit = totalIncome - totalExpense;
    const creditCapacity = Math.max(0, Math.round(netProfit * 0.33));

    return {
        totalIncome,
        totalExpense,
        incomeCount,
        expenseCount,
        netProfit,
        creditCapacity
    };
}

function renderTransactions() {
    const tbody = document.getElementById('transactionsTableBody');
    const filterEl = document.getElementById('txFilterCategory');
    if (!tbody) return;

    tbody.innerHTML = '';

    const metrics = calculateCashflowMetrics();
    document.getElementById('cbTotalIncome').textContent = formatFCFA(metrics.totalIncome);
    document.getElementById('cbIncomeCount').textContent = `${metrics.incomeCount} opération(s)`;
    document.getElementById('cbTotalExpense').textContent = formatFCFA(metrics.totalExpense);
    document.getElementById('cbExpenseCount').textContent = `${metrics.expenseCount} opération(s)`;
    document.getElementById('cbNetProfit').textContent = formatFCFA(metrics.netProfit);
    document.getElementById('cbCreditCapacity').textContent = formatFCFA(metrics.creditCapacity);

    let filtered = STATE.transactions;
    if (filterEl && filterEl.value !== 'all') {
        filtered = STATE.transactions.filter(t => t.type === filterEl.value);
    }

    if (filtered.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align:center; padding: 24px; color: #888888;">
                    Aucune transaction enregistrée. Ajoutez vos recettes/dépenses ou chargez un profil type.
                </td>
            </tr>
        `;
        return;
    }

    filtered.forEach(tx => {
        const tr = document.createElement('tr');
        const isIncome = tx.type === 'income';
        tr.innerHTML = `
            <td>${tx.date}</td>
            <td><strong>${escapeHTML(tx.description)}</strong></td>
            <td><span class="profile-badge">${escapeHTML(tx.category)}</span></td>
            <td><strong>${isIncome ? 'Entrée (+)' : 'Sortie (-)'}</strong></td>
            <td><strong style="color: ${isIncome ? '#000000' : '#444444'};">${isIncome ? '+' : '-'}${formatFCFA(tx.amount)}</strong></td>
            <td>
                <button class="btn btn-sm btn-secondary" onclick="deleteTransaction('${tx.id}')">Supprimer</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function loadDemoCashbook(profileKey, notify = true) {
    const today = new Date();
    const formatDate = (offsetDays) => {
        const d = new Date(today);
        d.setDate(d.getDate() - offsetDays);
        return d.toISOString().split('T')[0];
    };

    if (profileKey === 'commercant_treichville') {
        STATE.transactions = [
            { id: '1', type: 'income', description: 'Vente gros 12 pièces pagnes wax', amount: 360000, category: 'Ventes journalières / Recettes boutique', date: formatDate(1) },
            { id: '2', type: 'expense', description: 'Achat réassort grossiste Port d\'Abidjan', amount: 180000, category: 'Achats de marchandises / Stocks', date: formatDate(2) },
            { id: '3', type: 'income', description: 'Recette journalière boutique marché', amount: 240000, category: 'Ventes journalières / Recettes boutique', date: formatDate(3) },
            { id: '4', type: 'expense', description: 'Loyer mensuel magasin Treichville', amount: 120000, category: 'Loyer commercial ou d\'habitation', date: formatDate(5) },
            { id: '5', type: 'income', description: 'Commande spéciale cérémonie mariage', amount: 450000, category: 'Ventes journalières / Recettes boutique', date: formatDate(6) },
            { id: '6', type: 'expense', description: 'Facture CIE & SODECI électricité', amount: 45000, category: 'Factures CIE (Électricité) / SODECI (Eau)', date: formatDate(8) },
            { id: '7', type: 'expense', description: 'Cotisation tontine commerçantes', amount: 80000, category: 'Cotisation Tontine / Épargne', date: formatDate(10) },
            { id: '8', type: 'income', description: 'Ventes accessoires & mercerie', amount: 190000, category: 'Ventes journalières / Recettes boutique', date: formatDate(12) }
        ];
        if (notify) showToast('Données chargées : Commerçante Treichville / Adjamé');
    } else if (profileKey === 'artisan_yopougon') {
        STATE.transactions = [
            { id: '1', type: 'income', description: 'Acompte fabrication salon en bois massif', amount: 500000, category: 'Prestations de services / Honoraires', date: formatDate(1) },
            { id: '2', type: 'expense', description: 'Achat bois d\'ébène & vernis quincaillerie', amount: 220000, category: 'Achats de marchandises / Stocks', date: formatDate(2) },
            { id: '3', type: 'expense', description: 'Paiement 2 apprentis menuisiers', amount: 80000, category: 'Alimentation & Charges familiales', date: formatDate(4) },
            { id: '4', type: 'income', description: 'Livraison étagères sur-mesure bureau', amount: 320000, category: 'Prestations de services / Honoraires', date: formatDate(6) },
            { id: '5', type: 'expense', description: 'Loyer atelier Yopougon Gesco', amount: 75000, category: 'Loyer commercial ou d\'habitation', date: formatDate(9) },
            { id: '6', type: 'income', description: 'Réparation portes & mobilier particulier', amount: 110000, category: 'Prestations de services / Honoraires', date: formatDate(11) }
        ];
        if (notify) showToast('Données chargées : Artisan Menuisier Yopougon');
    } else if (profileKey === 'fonctionnaire_cocody') {
        STATE.transactions = [
            { id: '1', type: 'income', description: 'Virement Salaire Solde Fonction Publique', amount: 620000, category: 'Salaire net ou État d\'émargement', date: formatDate(1) },
            { id: '2', type: 'expense', description: 'Loyer appartement Cocody Angré', amount: 180000, category: 'Loyer commercial ou d\'habitation', date: formatDate(2) },
            { id: '3', type: 'expense', description: 'Factures CIE & SODECI domicile', amount: 38000, category: 'Factures CIE (Électricité) / SODECI (Eau)', date: formatDate(5) },
            { id: '4', type: 'expense', description: 'Carburant mensuel véhicule', amount: 60000, category: 'Carburant & Transport logistique', date: formatDate(7) },
            { id: '5', type: 'expense', description: 'Frais scolarité enfants & cantine', amount: 90000, category: 'Frais de scolarité & Santé', date: formatDate(10) },
            { id: '6', type: 'income', description: 'Cours de soutien universitaires', amount: 120000, category: 'Prestations de services / Honoraires', date: formatDate(12) }
        ];
        if (notify) showToast('Données chargées : Fonctionnaire Éducation Cocody');
    }

    saveStateToStorage();
    renderTransactions();
    calculateScore();
    updateClientSimulation();
    updateDashboardMetrics();
}

function clearCashbook() {
    STATE.transactions = [];
    saveStateToStorage();
    renderTransactions();
    calculateScore();
    updateClientSimulation();
    updateDashboardMetrics();
    showToast('Carnet de caisse réinitialisé');
}

// =============================================================================
// SCORING ENGINE
// =============================================================================
function calculateScore() {
    const scSeniorityEl = document.getElementById('scSeniority');
    const scBankingEl = document.getElementById('scBanking');
    const scGuaranteeEl = document.getElementById('scGuarantee');
    const scSavingsEl = document.getElementById('scSavings');

    const seniorityScore = scSeniorityEl ? parseInt(scSeniorityEl.value, 10) : 18;
    const bankingScore = scBankingEl ? parseInt(scBankingEl.value, 10) : 18;
    const guaranteeScore = scGuaranteeEl ? parseInt(scGuaranteeEl.value, 10) : 16;
    const savingsScore = scSavingsEl ? parseInt(scSavingsEl.value, 10) : 18;

    const metrics = calculateCashflowMetrics();
    let capacityScore = 15;
    if (metrics.netProfit > 800000) capacityScore = 25;
    else if (metrics.netProfit > 400000) capacityScore = 20;
    else if (metrics.netProfit > 150000) capacityScore = 15;
    else if (metrics.netProfit > 0) capacityScore = 10;
    else capacityScore = 5;

    const totalScore = Math.min(100, Math.round((capacityScore + seniorityScore + guaranteeScore + savingsScore) * (100 / 100)));

    let level = 'MOYEN';
    let verdictBadgeClass = 'badge-medium';
    const recs = [];

    if (totalScore >= 70) {
        level = 'FORT';
        verdictBadgeClass = 'badge-strong';
        recs.push('Votre dossier présente une solvabilité élevée. Vous êtes immédiatement éligible aux microfinances et banques partenaires.');
        recs.push('Préparez vos 3 derniers relevés de compte / relevés Wave/Orange Money et votre pièce d\'identité (CNI / Passeport).');
    } else if (totalScore >= 50) {
        level = 'MOYEN';
        verdictBadgeClass = 'badge-medium';
        recs.push('Votre dossier est viable mais peut être consolidé pour obtenir un accord sans différé.');
        recs.push('Renforcez votre apport initial de 10% supplémentaire ou fournissez une caution solidaire salariée.');
    } else {
        level = 'À RENFORCER';
        verdictBadgeClass = 'badge-weak';
        recs.push('Le risque perçu par les analystes de crédit est élevé à ce stade.');
        recs.push('Réduisez le montant d\'emprunt demandé ou allongez la durée pour abaisser la mensualité.');
    }

    STATE.score = {
        total: totalScore,
        capacity: capacityScore,
        seniority: seniorityScore,
        guarantee: guaranteeScore,
        savings: savingsScore,
        level: level,
        recommendations: recs
    };

    const scoreValEl = document.getElementById('scoreValueDisplay');
    const badgeEl = document.getElementById('scoreVerdictBadge');
    if (scoreValEl) scoreValEl.textContent = totalScore;
    if (badgeEl) {
        badgeEl.textContent = `DOSSIER ${level}`;
        badgeEl.className = `score-verdict-badge ${verdictBadgeClass}`;
    }

    updateProgressBar('barCapacity', 'valCapacity', capacityScore, 25);
    updateProgressBar('barSeniority', 'valSeniority', seniorityScore, 25);
    updateProgressBar('barGuarantee', 'valGuarantee', guaranteeScore, 25);
    updateProgressBar('barSavings', 'valSavings', savingsScore, 25);

    const recList = document.getElementById('recommendationsList');
    if (recList) {
        recList.innerHTML = '';
        recs.forEach(r => {
            const li = document.createElement('li');
            li.textContent = r;
            recList.appendChild(li);
        });
    }

    updateDashboardMetrics();
}

function updateProgressBar(barId, valId, current, max) {
    const bar = document.getElementById(barId);
    const val = document.getElementById(valId);
    if (bar) bar.style.width = `${(current / max) * 100}%`;
    if (val) val.textContent = `${current}/${max}`;
}

function updateDashboardMetrics() {
    const metrics = calculateCashflowMetrics();
    const dashCap = document.getElementById('dashRepayCapacity');
    const dashScoreVal = document.getElementById('dashScoreValue');
    const dashScoreStat = document.getElementById('dashScoreStatus');
    const dashMaxLoan = document.getElementById('dashMaxLoan');

    if (dashCap) dashCap.textContent = formatFCFA(metrics.creditCapacity);
    if (dashScoreVal) dashScoreVal.textContent = `${STATE.score.total} / 100`;
    if (dashScoreStat) dashScoreStat.textContent = `Dossier ${STATE.score.level}`;
    
    const maxLoan = metrics.creditCapacity * 24 * 0.85;
    if (dashMaxLoan) dashMaxLoan.textContent = formatFCFA(Math.round(maxLoan));

    updateDossierPreviewDoc();
}

// =============================================================================
// FINANCIAL EDUCATION & QUIZ
// =============================================================================
const QUIZ_QUESTIONS = [
    {
        id: 1,
        question: "Quelle est la règle maximale recommandée pour la charge mensuelle de remboursement d'un crédit ?",
        options: [
            "Au maximum 33% (un tiers) de vos bénéfices ou revenus nets mensuels",
            "Environ 75% si vous n'avez pas d'enfants à charge",
            "100% de vos recettes journalières"
        ],
        correct: 0,
        explanation: "La règle prudentielle de l'UEMOA plafonne l'endettement à 33% pour préserver votre niveau de vie."
    },
    {
        id: 2,
        question: "Quelle est la différence majeure entre une Banque et une Microfinance (IMF) en Côte d'Ivoire ?",
        options: [
            "Les banques ne prêtent jamais d'argent aux Ivoiriens",
            "Les microfinances acceptent d'analyser l'activité informelle sur le terrain via le carnet de caisse",
            "Les microfinances n'appliquent aucun taux d'intérêt"
        ],
        correct: 1,
        explanation: "Les IMF disposent d'agents de terrain qui évaluent les stocks et les carnets de caisse sans exiger de bilan certifié."
    },
    {
        id: 3,
        question: "Si vous n'avez pas de titre foncier, quelle garantie alternative est acceptée ?",
        options: [
            "Une promesse verbale sans témoin",
            "Le nantissement d'un matériel d'exploitation, un véhicule ou une caution solidaire",
            "Un ticket de loterie"
        ],
        correct: 1,
        explanation: "Le nantissement de matériel d'exploitation et la caution solidaire d'un tiers sont couramment acceptés."
    },
    {
        id: 4,
        question: "Pourquoi tenir un carnet de caisse régulier ?",
        options: [
            "Uniquement pour payer des taxes",
            "Pour prouver son chiffre d'affaires et sa capacité de remboursement sans bulletin de paie",
            "C'est une obligation sans utilité financière"
        ],
        correct: 1,
        explanation: "Le carnet de caisse reconstitue un état financier probant que les comités de crédit peuvent valider."
    }
];

function initQuiz() {
    const container = document.getElementById('quizContainer');
    if (!container) return;

    container.innerHTML = '';
    QUIZ_QUESTIONS.forEach((q, idx) => {
        const block = document.createElement('div');
        block.className = 'quiz-question-block';
        
        let optionsHtml = '';
        q.options.forEach((opt, optIdx) => {
            optionsHtml += `
                <label class="quiz-option-label">
                    <input type="radio" name="quiz_q_${q.id}" value="${optIdx}">
                    <span>${opt}</span>
                </label>
            `;
        });

        block.innerHTML = `
            <div class="quiz-q-title">${idx + 1}. ${q.question}</div>
            <div class="quiz-options-list">
                ${optionsHtml}
            </div>
            <div class="quiz-feedback" id="quiz_feedback_${q.id}"></div>
        `;
        container.appendChild(block);
    });
}

function checkQuizAnswers() {
    let score = 0;
    QUIZ_QUESTIONS.forEach(q => {
        const selected = document.querySelector(`input[name="quiz_q_${q.id}"]:checked`);
        const feedback = document.getElementById(`quiz_feedback_${q.id}`);

        if (!selected) {
            feedback.className = 'quiz-feedback incorrect';
            feedback.textContent = 'Veuillez sélectionner une réponse pour cette question.';
            return;
        }

        const userVal = parseInt(selected.value, 10);
        if (userVal === q.correct) {
            score++;
            feedback.className = 'quiz-feedback correct';
            feedback.textContent = `Correct ! ${q.explanation}`;
        } else {
            feedback.className = 'quiz-feedback incorrect';
            feedback.textContent = `Incorrect. ${q.explanation}`;
        }
    });

    const badge = document.getElementById('quizScoreBadge');
    if (badge) badge.textContent = `Score : ${score} / ${QUIZ_QUESTIONS.length}`;

    showToast(`Quiz complété : ${score} sur ${QUIZ_QUESTIONS.length} bonnes réponses.`);
}

function resetQuiz() {
    initQuiz();
    const badge = document.getElementById('quizScoreBadge');
    if (badge) badge.textContent = `Score : 0 / ${QUIZ_QUESTIONS.length}`;
    showToast('Quiz réinitialisé');
}

// =============================================================================
// DOSSIER SUBMISSION & MOBILE MONEY CHECKOUT
// =============================================================================
function handleDossierSubmission(event) {
    event.preventDefault();
    const nom = document.getElementById('subNom').value.trim();
    const phone = document.getElementById('subPhone').value.trim();
    const city = document.getElementById('subCity').value;
    const activity = document.getElementById('subActivity').value.trim();
    const reqAmount = parseFloat(document.getElementById('subRequestedAmount').value);
    const duration = parseInt(document.getElementById('subTargetDuration').value, 10);
    const partner = document.getElementById('subPartner').value;
    const momoMethod = document.querySelector('input[name="momoMethod"]:checked').value;

    if (!nom || !phone || isNaN(reqAmount) || reqAmount <= 0) {
        showToast('Veuillez remplir correctement tous les champs.');
        return;
    }

    let feeAmount = 10000;
    if (reqAmount <= 1000000) feeAmount = 5000;
    else if (reqAmount > 5000000) feeAmount = 25000;

    const metrics = calculateCashflowMetrics();

    STATE.currentDossier = {
        ref: `CP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        applicantName: nom,
        phone,
        city,
        activity,
        category: STATE.currentUser ? STATE.currentUser.category : 'entrepreneur',
        requestedAmount: reqAmount,
        targetDuration: duration,
        partner,
        monthlyRevenue: metrics.totalIncome,
        repayCapacity: metrics.creditCapacity,
        scoreVal: STATE.score.total,
        isPaid: false,
        feeAmount,
        momoMethod,
        status: 'En étude',
        createdAt: new Date().toLocaleDateString('fr-FR')
    };

    updateDossierPreviewDoc();

    document.getElementById('momoProviderName').textContent = `${momoMethod} Côte d'Ivoire`;
    document.getElementById('momoPaymentCost').textContent = formatFCFA(feeAmount);
    document.getElementById('momoClientTarget').textContent = nom;
    document.getElementById('momoPhoneInput').value = phone;

    openModal('modalMomoPayment');
}

function confirmMomoPayment() {
    closeModal('modalMomoPayment');
    STATE.currentDossier.isPaid = true;
    STATE.currentDossier.status = 'Pré-qualifié';

    // Add to Admin Leads Pipeline
    STATE.leads.unshift({ ...STATE.currentDossier });
    saveStateToStorage();

    updateDossierPreviewDoc();
    renderAdminKPIs();
    renderAdminLeads();

    showToast(`Paiement de ${formatFCFA(STATE.currentDossier.feeAmount)} validé par ${STATE.currentDossier.momoMethod}. Dossier transmis aux partenaires.`);
}

function updateDossierPreviewDoc() {
    const d = STATE.currentDossier;
    if (!d) return;

    const refEl = document.getElementById('docRef');
    const catEl = document.getElementById('docCategoryTag');
    const nameEl = document.getElementById('docApplicantName');
    const actEl = document.getElementById('docApplicantActivity');
    const amountEl = document.getElementById('docAmount');
    const revEl = document.getElementById('docMonthlyRevenue');
    const capEl = document.getElementById('docRepayCapacity');
    const scoreEl = document.getElementById('docScoreVal');
    const payEl = document.getElementById('docPaymentStatus');
    const subFeeEl = document.getElementById('subFeeAmount');

    if (refEl) refEl.textContent = d.ref;
    if (catEl) catEl.textContent = d.category === 'entrepreneur' ? 'PROFIL ENTREPRENEUR / COMMERÇANT' : 'PROFIL SALARIÉ / FONCTIONNAIRE';
    if (nameEl) nameEl.textContent = d.applicantName || (STATE.currentUser ? STATE.currentUser.name : 'Non renseigné');
    if (actEl) actEl.textContent = `${d.activity || '--'} (${d.city || '--'})`;
    if (amountEl) amountEl.textContent = formatFCFA(d.requestedAmount);
    if (revEl) revEl.textContent = formatFCFA(d.monthlyRevenue);
    if (capEl) capEl.textContent = formatFCFA(d.repayCapacity);
    if (scoreEl) scoreEl.textContent = `${d.scoreVal} / 100 (${STATE.score.level})`;
    if (subFeeEl) subFeeEl.textContent = formatFCFA(d.feeAmount);

    if (payEl) {
        if (d.isPaid) {
            payEl.className = 'badge-status-paid';
            payEl.textContent = `Frais Réglés (${formatFCFA(d.feeAmount)} via ${d.momoMethod || 'Mobile Money'})`;
        } else {
            payEl.className = 'badge-status-unpaid';
            payEl.textContent = `En attente de règlement (${formatFCFA(d.feeAmount)})`;
        }
    }
}

function printDossier() {
    window.print();
}

function shareDossierLink() {
    const url = window.location.href;
    if (navigator.clipboard) {
        navigator.clipboard.writeText(url);
        showToast('Lien du dossier copié dans le presse-papiers');
    } else {
        showToast('Lien prêt à être partagé');
    }
}

// =============================================================================
// ADMIN DASHBOARD & BROKER COMMISSION ENGINE
// =============================================================================
function initSampleLeads() {
    STATE.leads = [
        {
            ref: 'CP-2026-0812',
            applicantName: 'Konan Yao Marcel',
            phone: '+225 07 11 22 33 44',
            city: 'Abidjan - Cocody',
            activity: 'Gérant supérette & demi-gros',
            category: 'entrepreneur',
            requestedAmount: 5000000,
            targetDuration: 24,
            partner: 'ADVANS CI',
            monthlyRevenue: 2800000,
            repayCapacity: 450000,
            scoreVal: 84,
            isPaid: true,
            feeAmount: 10000,
            status: 'Validé & Financé',
            createdAt: '25/08/2026'
        },
        {
            ref: 'CP-2026-0824',
            applicantName: 'Ahou Kouakou Bernadette',
            phone: '+225 05 44 55 66 77',
            city: 'Bouaké',
            activity: 'Grossiste anacarde & maïs',
            category: 'entrepreneur',
            requestedAmount: 3500000,
            targetDuration: 18,
            partner: 'BAOBAB CI',
            monthlyRevenue: 1900000,
            repayCapacity: 380000,
            scoreVal: 76,
            isPaid: true,
            feeAmount: 10000,
            status: 'Transmis aux partenaires',
            createdAt: '26/08/2026'
        },
        {
            ref: 'CP-2026-0839',
            applicantName: 'Bamba Souleymane',
            phone: '+225 01 02 03 04 05',
            city: 'Abidjan - Plateau',
            activity: 'Cadre bancaire (Salarié CDI)',
            category: 'salarie',
            requestedAmount: 12000000,
            targetDuration: 48,
            partner: 'SGCI',
            monthlyRevenue: 1100000,
            repayCapacity: 360000,
            scoreVal: 91,
            isPaid: true,
            feeAmount: 25000,
            status: 'Pré-qualifié',
            createdAt: '27/08/2026'
        },
        {
            ref: 'CP-2026-0845',
            applicantName: 'Diabaté Fatou',
            phone: '+225 07 99 88 77 66',
            city: 'Abidjan - Adjamé',
            activity: 'Vente chaussures au détail',
            category: 'entrepreneur',
            requestedAmount: 1500000,
            targetDuration: 12,
            partner: 'FIN\'ELLE',
            monthlyRevenue: 750000,
            repayCapacity: 140000,
            scoreVal: 62,
            isPaid: false,
            feeAmount: 10000,
            status: 'En étude',
            createdAt: '27/08/2026'
        }
    ];
    saveStateToStorage();
}

function renderAdminKPIs() {
    let totalDossiers = STATE.leads.length;
    let totalVolume = 0;
    let totalFees = 0;

    STATE.leads.forEach(l => {
        totalVolume += l.requestedAmount;
        if (l.isPaid) totalFees += l.feeAmount;
    });

    const totalCommissions = totalVolume * 0.02;

    const admDossiersEl = document.getElementById('admTotalDossiers');
    const admVolEl = document.getElementById('admTotalVolume');
    const admFeesEl = document.getElementById('admTotalFeesCollected');
    const admCommEl = document.getElementById('admTotalCommissions');

    if (admDossiersEl) admDossiersEl.textContent = totalDossiers;
    if (admVolEl) admVolEl.textContent = formatFCFA(totalVolume);
    if (admFeesEl) admFeesEl.textContent = formatFCFA(totalFees);
    if (admCommEl) admCommEl.textContent = formatFCFA(Math.round(totalCommissions));
}

function renderAdminLeads() {
    const tbody = document.getElementById('adminLeadsTableBody');
    const filterEl = document.getElementById('admFilterStatus');
    if (!tbody) return;

    renderAdminKPIs();
    tbody.innerHTML = '';

    let filtered = STATE.leads;
    if (filterEl && filterEl.value !== 'all') {
        filtered = STATE.leads.filter(l => l.status === filterEl.value);
    }

    if (filtered.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="9" style="text-align:center; padding: 24px; color: #888888;">
                    Aucun dossier trouvé pour ce filtre.
                </td>
            </tr>
        `;
        return;
    }

    filtered.forEach(lead => {
        const tr = document.createElement('tr');
        const statusClass = getStatusClass(lead.status);

        tr.innerHTML = `
            <td><strong>${lead.ref}</strong></td>
            <td>
                <strong>${escapeHTML(lead.applicantName)}</strong><br>
                <span class="text-muted" style="font-size:0.75rem;">${escapeHTML(lead.phone)} - ${escapeHTML(lead.city)}</span>
            </td>
            <td><span class="profile-badge">${lead.category === 'entrepreneur' ? 'Entrepreneur' : 'Salarié'}</span></td>
            <td><strong>${formatFCFA(lead.requestedAmount)}</strong></td>
            <td><strong>${lead.scoreVal}/100</strong></td>
            <td>${escapeHTML(lead.partner)}</td>
            <td>
                <span class="${lead.isPaid ? 'badge-status-paid' : 'badge-status-unpaid'}">
                    ${lead.isPaid ? 'Payé' : 'Non payé'}
                </span>
            </td>
            <td><span class="badge-lead-status ${statusClass}">${lead.status}</span></td>
            <td>
                <button class="btn btn-sm btn-secondary" onclick="openLeadAuditModal('${lead.ref}')">Auditer</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function getStatusClass(status) {
    switch (status) {
        case 'En étude': return 'status-study';
        case 'Pré-qualifié': return 'status-qualified';
        case 'Transmis aux partenaires': return 'status-transmitted';
        case 'Validé & Financé': return 'status-validated';
        case 'Rejeté': return 'status-rejected';
        default: return 'status-study';
    }
}

function openLeadAuditModal(ref) {
    const lead = STATE.leads.find(l => l.ref === ref);
    if (!lead) return;

    document.getElementById('auditLeadRef').textContent = `#${lead.ref}`;
    const content = document.getElementById('modalLeadAuditContent');
    const commissionEst = Math.round(lead.requestedAmount * 0.02);

    content.innerHTML = `
        <div class="dossier-preview-document">
            <div class="doc-header">
                <div class="doc-brand">DOSSIER AUDIT &bull; ${lead.ref} &bull; REÇU LE ${lead.createdAt || 'Aujourd\'hui'}</div>
                <div class="doc-tag">${lead.category === 'entrepreneur' ? 'SECTEUR INFORMEL / PME' : 'SECTEUR FORMEL / ÉTAT'}</div>
            </div>
            <div class="doc-body">
                <div class="doc-row"><span>Demandeur :</span><strong>${escapeHTML(lead.applicantName)}</strong></div>
                <div class="doc-row"><span>Téléphone / Contact :</span><strong>${escapeHTML(lead.phone)}</strong></div>
                <div class="doc-row"><span>Localisation :</span><strong>${escapeHTML(lead.city)}</strong></div>
                <div class="doc-row"><span>Activité / Emploi :</span><strong>${escapeHTML(lead.activity)}</strong></div>
                <div class="doc-row"><span>Montant Demandé :</span><strong>${formatFCFA(lead.requestedAmount)} (sur ${lead.targetDuration} mois)</strong></div>
                <div class="doc-row"><span>Chiffre d'Affaires Mensuel :</span><strong>${formatFCFA(lead.monthlyRevenue)}</strong></div>
                <div class="doc-row"><span>Capacité de Remboursement :</span><strong>${formatFCFA(lead.repayCapacity)} / mois</strong></div>
                <div class="doc-row"><span>Score de Solvabilité :</span><strong>${lead.scoreVal} / 100</strong></div>
                <div class="doc-row"><span>Institution Partenaire Cible :</span><strong>${escapeHTML(lead.partner)}</strong></div>
                <div class="doc-row"><span>Commission d'Apporteur Estimée (2%) :</span><strong>${formatFCFA(commissionEst)}</strong></div>
            </div>
        </div>

        <div class="form-group mt-3">
            <label for="auditStatusUpdate">Mettre à Jour le Statut Bancaire :</label>
            <select id="auditStatusUpdate" class="form-control" onchange="updateLeadStatus('${lead.ref}', this.value)">
                <option value="En étude" ${lead.status === 'En étude' ? 'selected' : ''}>En étude</option>
                <option value="Pré-qualifié" ${lead.status === 'Pré-qualifié' ? 'selected' : ''}>Pré-qualifié</option>
                <option value="Transmis aux partenaires" ${lead.status === 'Transmis aux partenaires' ? 'selected' : ''}>Transmis aux partenaires</option>
                <option value="Validé & Financé" ${lead.status === 'Validé & Financé' ? 'selected' : ''}>Validé & Financé (Décaissé)</option>
                <option value="Rejeté" ${lead.status === 'Rejeté' ? 'selected' : ''}>Rejeté</option>
            </select>
        </div>
    `;

    openModal('modalLeadAudit');
}

function updateLeadStatus(ref, newStatus) {
    const lead = STATE.leads.find(l => l.ref === ref);
    if (lead) {
        lead.status = newStatus;
        saveStateToStorage();
        renderAdminLeads();
        showToast(`Statut du dossier ${ref} mis à jour : ${newStatus}`);
    }
}

function generateRandomMockLead() {
    const names = ['Koffi N\'Guessan', 'Traoré Bakary', 'Coulibaly Salimata', 'N’Dri Affoué Chantal', 'Koné Mamadou'];
    const cities = ['Abidjan - Treichville', 'Abidjan - Yopougon', 'Abidjan - Koumassi', 'San-Pédro', 'Bouaké'];
    const activities = ['Transporteur Wôrô-wôrô', 'Boutique Quincaillerie', 'Vente vivriers bord champ', 'Artisan Couturier', 'Menuisier PME'];
    const partners = ['ADVANS CI', 'BAOBAB CI', 'FIN\'ELLE', 'UNACOOPEC-CI', 'SGCI'];

    const randName = names[Math.floor(Math.random() * names.length)];
    const randCity = cities[Math.floor(Math.random() * cities.length)];
    const randAct = activities[Math.floor(Math.random() * activities.length)];
    const randPartner = partners[Math.floor(Math.random() * partners.length)];
    const randAmount = Math.floor(Math.random() * 40 + 5) * 100000;
    const randScore = Math.floor(Math.random() * 35 + 60);

    const newLead = {
        ref: `CP-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
        applicantName: randName,
        phone: `+225 07 ${Math.floor(10000000 + Math.random() * 89999999)}`,
        city: randCity,
        activity: randAct,
        category: 'entrepreneur',
        requestedAmount: randAmount,
        targetDuration: 18,
        partner: randPartner,
        monthlyRevenue: Math.round(randAmount * 0.6),
        repayCapacity: Math.round(randAmount * 0.15),
        scoreVal: randScore,
        isPaid: true,
        feeAmount: 10000,
        status: 'Transmis aux partenaires',
        createdAt: new Date().toLocaleDateString('fr-FR')
    };

    STATE.leads.unshift(newLead);
    saveStateToStorage();
    renderAdminLeads();
    showToast(`Nouveau dossier généré : ${randName} (${formatFCFA(randAmount)})`);
}

function exportLeadsCSV() {
    let csv = 'Ref;Demandeur;Telephone;Ville;Activite;Categorie;Montant_Demande_FCFA;Duree_Mois;Institution_Partenaire;Score;Frais_Payes;Commission_Estimee_FCFA;Statut;Date\n';
    STATE.leads.forEach(l => {
        const comm = Math.round(l.requestedAmount * 0.02);
        csv += `"${l.ref}";"${l.applicantName}";"${l.phone}";"${l.city}";"${l.activity}";"${l.category}";${l.requestedAmount};${l.targetDuration};"${l.partner}";${l.scoreVal};${l.isPaid ? 'OUI' : 'NON'};${comm};"${l.status}";"${l.createdAt || ''}"\n`;
    });
    downloadCSV(csv, `Pipeline_Partenaires_CreditPro_${new Date().toISOString().split('T')[0]}.csv`);
    showToast('Export du pipeline partenaire téléchargé en CSV');
}

// =============================================================================
// MODAL & TOAST HELPERS
// =============================================================================
function openModal(modalId) {
    const m = document.getElementById(modalId);
    if (m) m.classList.add('active');
}

function closeModal(modalId) {
    const m = document.getElementById(modalId);
    if (m) m.classList.remove('active');
}

function showToast(message) {
    const container = document.getElementById('toastContainer');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast-msg';
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 4000);
}

// =============================================================================
// FORMATTING & STORAGE HELPERS
// =============================================================================
function formatFCFA(num) {
    if (isNaN(num)) return '0 FCFA';
    return Math.round(num).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' FCFA';
}

function escapeHTML(str) {
    if (!str) return '';
    return str.replace(/[&<>'"]/g, 
        tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag)
    );
}

function downloadCSV(csvContent, filename) {
    const blob = new Blob(["\ufeff" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function saveStateToStorage() {
    try {
        localStorage.setItem('CREDIT_PRO_TRANSACTIONS', JSON.stringify(STATE.transactions));
        localStorage.setItem('CREDIT_PRO_LEADS', JSON.stringify(STATE.leads));
        if (STATE.currentUser) {
            localStorage.setItem('CREDIT_PRO_USER', JSON.stringify(STATE.currentUser));
        } else {
            localStorage.removeItem('CREDIT_PRO_USER');
        }
    } catch (e) {
        console.warn('Storage saving failed', e);
    }
}

function loadStateFromStorage() {
    try {
        const txs = localStorage.getItem('CREDIT_PRO_TRANSACTIONS');
        const leads = localStorage.getItem('CREDIT_PRO_LEADS');
        const user = localStorage.getItem('CREDIT_PRO_USER');
        if (txs) STATE.transactions = JSON.parse(txs);
        if (leads) STATE.leads = JSON.parse(leads);
        if (user) STATE.currentUser = JSON.parse(user);
    } catch (e) {
        console.warn('Storage loading failed', e);
    }
}
