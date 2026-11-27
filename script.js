// ==========================================================================
// BUKY.IA - Strategic Web Development JavaScript
// Commercial Conversion Architecture & Form Handling System
// ==========================================================================

/**
 * CONFIGURACIÓN DEL PROPIETARIO
 * Edite estas variables para ajustar canales de contacto o conectar backend.
 */
const BUKY_CONFIG = {
    // Número oficial de WhatsApp de BUKY.IA (Confirmado en proyecto: Mendoza, Argentina)
    whatsappNumber: '5492612553772',

    // Endpoint opcional para recepción de presupuestos vía correo/backend (ej: Formspree, Resend o Webhook).
    // Si permanece en null, el formulario procesa el despacho asistido directo por WhatsApp.
    emailEndpoint: null
};

document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initFAQAccordion();
    initQuoteForm();
    initScrollSpy();
});

/**
 * 1. Mobile Menu Navigation & Sticky Header Elevation
 */
function initNavigation() {
    const hamburger = document.getElementById('hamburger');
    const navMenu = document.getElementById('navMenu');
    const navbar = document.getElementById('navbar');

    if (hamburger && navMenu) {
        hamburger.addEventListener('click', () => {
            const isExpanded = hamburger.getAttribute('aria-expanded') === 'true';
            hamburger.setAttribute('aria-expanded', !isExpanded);
            hamburger.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        // Close menu upon navigation link click
        navMenu.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
                hamburger.setAttribute('aria-expanded', 'false');
            });
        });

        // Close when clicking outside of menu
        document.addEventListener('click', (e) => {
            if (!navMenu.contains(e.target) && !hamburger.contains(e.target) && navMenu.classList.contains('active')) {
                hamburger.classList.remove('active');
                navMenu.classList.remove('active');
                hamburger.setAttribute('aria-expanded', 'false');
            }
        });
    }

    // Header elevation on scroll
    window.addEventListener('scroll', () => {
        if (!navbar) return;
        if (window.scrollY > 40) {
            navbar.style.background = 'rgba(10, 14, 39, 0.96)';
            navbar.style.borderColor = 'rgba(139, 92, 246, 0.3)';
        } else {
            navbar.style.background = 'rgba(10, 14, 39, 0.85)';
            navbar.style.borderColor = 'rgba(255, 255, 255, 0.08)';
        }
    });

    // Smooth scroll for internal anchor links with sticky header offset
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (!href || href === '#') return;

            const targetElement = document.querySelector(href);
            if (targetElement) {
                e.preventDefault();
                const headerHeight = 78;
                const elementTop = targetElement.getBoundingClientRect().top + window.pageYOffset;
                window.scrollTo({
                    top: elementTop - headerHeight,
                    behavior: 'smooth'
                });
            }
        });
    });
}

/**
 * 2. FAQ Accessible Accordion
 */
function initFAQAccordion() {
    const faqItems = document.querySelectorAll('.faq-item');
    if (!faqItems.length) return;

    faqItems.forEach(item => {
        const btn = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');

        if (!btn || !answer) return;

        btn.addEventListener('click', () => {
            const isOpen = item.classList.contains('active');

            // Close all items
            faqItems.forEach(otherItem => {
                otherItem.classList.remove('active');
                const otherBtn = otherItem.querySelector('.faq-question');
                const otherAnswer = otherItem.querySelector('.faq-answer');
                if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
                if (otherAnswer) otherAnswer.style.maxHeight = null;
            });

            // Toggle selected item
            if (!isOpen) {
                item.classList.add('active');
                btn.setAttribute('aria-expanded', 'true');
                answer.style.maxHeight = answer.scrollHeight + 'px';
            }
        });
    });

    // Open first item by default for quick preview
    const firstItem = faqItems[0];
    if (firstItem) {
        const firstBtn = firstItem.querySelector('.faq-question');
        const firstAnswer = firstItem.querySelector('.faq-answer');
        firstItem.classList.add('active');
        if (firstBtn) firstBtn.setAttribute('aria-expanded', 'true');
        if (firstAnswer) firstAnswer.style.maxHeight = firstAnswer.scrollHeight + 'px';
    }
}

/**
 * 3. Commercial Quote Form System
 * Features: Real client-side validation, honest no-fake-dispatch handling,
 * and direct assisted WhatsApp dispatch or backend endpoint integration.
 */
function initQuoteForm() {
    const form = document.getElementById('quoteForm');
    const statusBox = document.getElementById('formStatusBox');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Elements
        const nameInput = document.getElementById('formName');
        const emailInput = document.getElementById('formEmail');
        const companyInput = document.getElementById('formCompany');
        const typeSelect = document.getElementById('formProjectType');
        const budgetSelect = document.getElementById('formBudget');
        const contactPrefSelect = document.getElementById('formContactPref');
        const detailsInput = document.getElementById('formDetails');
        const submitBtn = document.getElementById('btnSubmitForm');

        // Reset errors
        clearFormErrors();
        if (statusBox) statusBox.style.display = 'none';

        // Validation Flags
        let isValid = true;
        let firstInvalidField = null;

        // 1. Validate Name
        const nameVal = nameInput.value.trim();
        if (nameVal.length < 2) {
            setFieldError('errorName', 'Por favor, ingresá tu nombre completo.');
            isValid = false;
            if (!firstInvalidField) firstInvalidField = nameInput;
        }

        // 2. Validate Email
        const emailVal = emailInput.value.trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(emailVal)) {
            setFieldError('errorEmail', 'Por favor, ingresá un correo electrónico válido.');
            isValid = false;
            if (!firstInvalidField) firstInvalidField = emailInput;
        }

        // 3. Validate Project Type
        const typeVal = typeSelect.value;
        if (!typeVal) {
            setFieldError('errorProjectType', 'Seleccioná el tipo de página web que necesitás.');
            isValid = false;
            if (!firstInvalidField) firstInvalidField = typeSelect;
        }

        // 4. Validate Details
        const detailsVal = detailsInput.value.trim();
        if (detailsVal.length < 10) {
            setFieldError('errorDetails', 'Por favor, escribí al menos una breve descripción (mínimo 10 caracteres).');
            isValid = false;
            if (!firstInvalidField) firstInvalidField = detailsInput;
        }

        if (!isValid) {
            if (firstInvalidField) firstInvalidField.focus();
            return;
        }

        const formData = {
            name: nameVal,
            email: emailVal,
            company: companyInput.value.trim() || 'No especificada',
            projectType: typeVal,
            budget: budgetSelect ? budgetSelect.value : 'A convenir',
            contactPref: contactPrefSelect ? contactPrefSelect.value : 'WhatsApp',
            details: detailsVal
        };

        // Check if an email backend endpoint is configured
        if (BUKY_CONFIG.emailEndpoint) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Enviando solicitud...';

            try {
                const response = await fetch(BUKY_CONFIG.emailEndpoint, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                    body: JSON.stringify(formData)
                });

                if (response.ok) {
                    showStatusMessage('success', '¡Solicitud enviada correctamente! Nos comunicaremos con vos a la brevedad para coordinar la propuesta.');
                    form.reset();
                } else {
                    showStatusMessage('error', 'Ocurrió un error al procesar el envío. Por favor, escribinos directamente por WhatsApp al +54 9 261 255-3772.');
                }
            } catch (err) {
                showStatusMessage('error', 'No se pudo conectar con el servidor de correo. Te invitamos a enviarnos tu consulta directamente por WhatsApp.');
            } finally {
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<i class="fa-solid fa-paper-plane" aria-hidden="true"></i> Enviar solicitud de presupuesto';
            }
        } else {
            // When no email backend is attached: Honest and seamless WhatsApp dispatch!
            // Build transparent, structured WhatsApp message
            const waMessage = 
`*SOLICITUD DE PRESUPUESTO - BUKY.IA*
---------------------------------------
• *Nombre:* ${formData.name}
• *Email:* ${formData.email}
• *Empresa / Marca:* ${formData.company}
• *Tipo de Web:* ${formData.projectType}
• *Presupuesto Estimado:* ${formData.budget}
• *Preferencia de Contacto:* ${formData.contactPref}

• *Detalle del Proyecto:*
${formData.details}
---------------------------------------
_Solicitud enviada desde buky-ia.vercel.app_`;

            const encodedWa = encodeURIComponent(waMessage);
            const waUrl = `https://wa.me/${BUKY_CONFIG.whatsappNumber}?text=${encodedWa}`;

            // Open WhatsApp window with popup-blocker safeguard
            const newWindow = window.open(waUrl, '_blank', 'noopener,noreferrer');

            // Show informative status box with fallback link
            showStatusMessage('success', 
                `<strong>¡Solicitud preparada!</strong> Hemos abierto WhatsApp con todos los datos de tu proyecto listos para enviar con un solo toque.<br>
                <div style="margin-top: 0.85rem;">
                    <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm" style="display: inline-flex;">
                        <i class="fa-brands fa-whatsapp"></i> Si no se abrió automáticamente, tocá acá
                    </a>
                </div>
                <p style="margin-top: 0.65rem; font-size: 0.82rem; color: var(--color-text-secondary);">
                    También podés escribirnos al <strong>+54 9 261 255-3772</strong> cuando lo desees.
                </p>`);
            
            form.reset();
        }
    });

    function setFieldError(elementId, message) {
        const errEl = document.getElementById(elementId);
        if (errEl) errEl.textContent = message;
    }

    function clearFormErrors() {
        document.querySelectorAll('.field-error').forEach(el => el.textContent = '');
    }

    function showStatusMessage(type, htmlContent) {
        if (!statusBox) return;
        statusBox.className = `form-status-box ${type}`;
        statusBox.innerHTML = htmlContent;
        statusBox.style.display = 'block';
        statusBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
}

/**
 * 4. ScrollSpy for Active Navigation Link Highlighting
 */
function initScrollSpy() {
    const sections = document.querySelectorAll('section[id]');
    if (!sections.length) return;

    window.addEventListener('scroll', () => {
        const scrollPosition = window.pageYOffset + 120;

        sections.forEach(sec => {
            const top = sec.offsetTop;
            const height = sec.offsetHeight;
            const id = sec.getAttribute('id');
            const navLink = document.querySelector(`.nav-menu a[href="#${id}"]`);

            if (navLink) {
                if (scrollPosition >= top && scrollPosition < top + height) {
                    navLink.classList.add('active');
                } else {
                    navLink.classList.remove('active');
                }
            }
        });
    });
}
