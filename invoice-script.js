// Invoice Editor Pro JavaScript
document.addEventListener('DOMContentLoaded', function() {
    // Initialize the application
    initializeApp();
    
    // Set current date
    document.getElementById('currentDate').textContent = new Date().toLocaleDateString();
    
    // Event listeners
    setupEventListeners();
});

function initializeApp() {
    // Add initial service item
    addService();
    
    // Update preview
    updatePreview();
}

function setupEventListeners() {
    // Template selection
    document.getElementById('templateSelect').addEventListener('change', function() {
        const template = this.value;
        const preview = document.getElementById('invoicePreview');
        preview.className = `invoice-preview ${template}`;
    });
    
    // Logo upload
    document.getElementById('logoInput').addEventListener('change', handleLogoUpload);
    
    // Form inputs
    const inputs = ['businessName', 'yourName', 'businessAddress', 'businessPhone', 'businessEmail', 
                   'clientName', 'clientAddress', 'invoiceMonth', 'invoiceDue', 
                   'paymentTermsTitle', 'paymentTermsText', 'thankYouMessage'];
    
    inputs.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener('input', updatePreview);
        }
    });
    
    // Typography controls
    const typographyControls = ['businessNameFont', 'businessNameColor', 'businessNameShadow', 'invoiceTitleFont', 'invoiceTitleColor', 'invoiceTitleShadow'];
    
    // Logo controls
    const logoControls = ['logoX', 'logoY', 'logoScale', 'logoOpacity', 'logoLayer'];
    
    typographyControls.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener('change', updateTypography);
        }
    });
    
    logoControls.forEach(id => {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener('input', updateLogo);
            element.addEventListener('change', updateLogo);
        }
    });
    
    // Initialize logo controls
    setupLogoControls();
    updateLogo();
    
    // Modal functionality
    setupModal();
    
    // Export functionality
    document.getElementById('exportBtn').addEventListener('click', exportToPDF);
    
    // Save/Load functionality
    document.getElementById('saveBtn').addEventListener('click', saveInvoice);
    document.getElementById('loadBtn').addEventListener('click', loadInvoice);
}

function handleLogoUpload(event) {
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const logoPreview = document.getElementById('logoPreview');
            const logoContainer = document.getElementById('logoContainer');
            
            logoPreview.src = e.target.result;
            logoContainer.style.display = 'block';
            
            // Initialize logo positioning
            setTimeout(() => {
                updateLogo();
            }, 100);
        };
        reader.readAsDataURL(file);
    }
}

function setupLogoControls() {
    // Update range value displays
    const ranges = ['logoX', 'logoY', 'logoScale', 'logoOpacity'];
    ranges.forEach(id => {
        const range = document.getElementById(id);
        const display = document.getElementById(id + 'Value');
        if (range && display) {
            range.addEventListener('input', () => {
                display.textContent = range.value + '%';
            });
        }
    });
}

function updateLogo() {
    const logoContainer = document.getElementById('logoContainer');
    if (!logoContainer || logoContainer.style.display === 'none') return;
    
    const x = document.getElementById('logoX')?.value || 50;
    const y = document.getElementById('logoY')?.value || 10;
    const scale = document.getElementById('logoScale')?.value || 100;
    const opacity = document.getElementById('logoOpacity')?.value || 100;
    const layer = document.getElementById('logoLayer')?.value || 'foreground';
    
    // Clear any existing transforms
    logoContainer.style.transform = '';
    
    // Calculate dynamic margins based on scale for proper positioning
    const baseWidth = 180;
    const scaledWidth = (baseWidth * scale) / 100;
    const halfWidth = scaledWidth / 2;
    const halfHeight = (scaledWidth * 0.5) / 2; // Approximate aspect ratio
    
    // Allow full page movement with extended ranges
    let adjustedX = x;
    let adjustedY = y;
    let marginLeft = -halfWidth;
    let marginTop = -halfHeight;
    
    // Handle extended horizontal range (-50% to 150%)
    if (x >= 145) {
        adjustedX = 150;
        marginLeft = -scaledWidth;
    } else if (x <= -45) {
        adjustedX = -50;
        marginLeft = 0;
    } else if (x >= 95 && x < 145) {
        marginLeft = -scaledWidth;
    } else if (x <= 5 && x > -45) {
        marginLeft = 0;
    }
    
    // Handle extended vertical range (-50% to 150%)
    if (y >= 145) {
        adjustedY = 150;
        marginTop = -scaledWidth * 0.5;
    } else if (y <= -45) {
        adjustedY = -50;
        marginTop = 0;
    } else if (y >= 95 && y < 145) {
        marginTop = -scaledWidth * 0.5;
    } else if (y <= 5 && y > -45) {
        marginTop = 0;
    }
    
    // Position using calculated values with overflow allowed
    logoContainer.style.position = 'absolute';
    logoContainer.style.left = adjustedX + '%';
    logoContainer.style.top = adjustedY + '%';
    logoContainer.style.marginLeft = marginLeft + 'px';
    logoContainer.style.marginTop = marginTop + 'px';
    logoContainer.style.zIndex = layer === 'background' ? '1' : '15';
    
    // Scale using width instead of transform
    logoContainer.style.width = scaledWidth + 'px';
    logoContainer.style.maxWidth = 'none';
    logoContainer.style.height = 'auto';
    
    // Opacity
    logoContainer.style.opacity = opacity / 100;
    
    // Layer - set z-index based on layer selection
    logoContainer.className = `logo-container ${layer}`;
    if (layer === 'background') {
        logoContainer.style.zIndex = '1';
    } else {
        logoContainer.style.zIndex = '15';
    }
    
    // Update value displays
    const xDisplay = document.getElementById('logoXValue');
    const yDisplay = document.getElementById('logoYValue');
    const scaleDisplay = document.getElementById('logoScaleValue');
    const opacityDisplay = document.getElementById('logoOpacityValue');
    
    if (xDisplay) xDisplay.textContent = x + '%';
    if (yDisplay) yDisplay.textContent = y + '%';
    if (scaleDisplay) scaleDisplay.textContent = scale + '%';
    if (opacityDisplay) opacityDisplay.textContent = opacity + '%';
}

function addService() {
    const serviceList = document.getElementById('serviceList');
    const serviceIndex = serviceList.children.length;
    
    const serviceItem = document.createElement('div');
    serviceItem.className = 'service-item';
    serviceItem.innerHTML = `
        <div class="service-item-header">
            <span>Service ${serviceIndex + 1}</span>
            <button type="button" class="btn-remove-service" onclick="removeService(this)">
                <i class="fas fa-trash"></i>
            </button>
        </div>
        <div class="service-item-fields">
            <div>
                <label>Description</label>
                <textarea placeholder="Service description" onchange="updatePreview()"></textarea>
            </div>
            <div>
                <label>Type</label>
                <select class="quantity-type" onchange="updateQuantityLabel(this); updatePreview()">
                    <option value="items">Items</option>
                    <option value="hours">Hours</option>
                </select>
            </div>
            <div>
                <label class="quantity-label">Items</label>
                <input type="number" placeholder="1" value="1" min="0" step="0.01" onchange="updatePreview()">
            </div>
            <div>
                <label class="rate-label">Rate ($)</label>
                <input type="number" placeholder="0.00" step="0.01" min="0" onchange="updatePreview()">
            </div>
        </div>
        <div class="service-total">
            Total: $<span class="service-amount">0.00</span>
        </div>
    `;
    
    serviceList.appendChild(serviceItem);
    updatePreview();
}

function removeService(button) {
    const serviceItem = button.closest('.service-item');
    serviceItem.remove();
    updatePreview();
}

function addPhone() {
    const phoneList = document.getElementById('phoneList');
    const phoneItem = document.createElement('div');
    phoneItem.className = 'contact-item';
    phoneItem.innerHTML = `
        <input type="tel" placeholder="Phone number" class="form-control" onchange="updatePreview()">
        <button type="button" class="btn-remove" onclick="removeContact(this)">
            <i class="fas fa-trash"></i>
        </button>
    `;
    phoneList.appendChild(phoneItem);
}

function addEmail() {
    const emailList = document.getElementById('emailList');
    const emailItem = document.createElement('div');
    emailItem.className = 'contact-item';
    emailItem.innerHTML = `
        <input type="email" placeholder="Email address" class="form-control" onchange="updatePreview()">
        <button type="button" class="btn-remove" onclick="removeContact(this)">
            <i class="fas fa-trash"></i>
        </button>
    `;
    emailList.appendChild(emailItem);
}

function removeContact(button) {
    const contactItem = button.closest('.contact-item');
    contactItem.remove();
    updatePreview();
}

function updatePreview() {
    // Update business info
    updateElement('previewBusinessName', 'businessName', 'Your Business Name');
    updateElement('previewYourName', 'yourName', 'Your Name');
    updateElement('previewBusinessAddress', 'businessAddress', '123 Business Street<br>City, State 12345');
    updateElement('previewBusinessPhone', 'businessPhone', '📞 (555) 123-4567', '📞 ');
    updateElement('previewBusinessEmail', 'businessEmail', '✉️ business@email.com', '✉️ ');
    
    // Update client info
    updateElement('previewClientName', 'clientName', 'Client Name');
    updateElement('previewClientAddress', 'clientAddress', 'Client Address');
    
    // Update invoice details
    updateElement('previewInvoiceMonth', 'invoiceMonth', 'Current Month');
    updateElement('previewInvoiceDue', 'invoiceDue', 'Select Date');
    
    // Update footer text
    updateElement('previewPaymentTermsTitle', 'paymentTermsTitle', 'Payment Terms');
    updateElement('previewPaymentTermsText', 'paymentTermsText', 'Payment is due within 30 days of invoice date. Late payments may incur additional fees.');
    updateElement('previewThankYouMessage', 'thankYouMessage', 'Thank you for your business!');
    
    // Update contact lists
    updateContactList('previewPhoneList', 'phoneList', '📞 ');
    updateContactList('previewEmailList', 'emailList', '✉️ ');
    
    // Update services table
    updateServicesTable();
    
    // Update totals
    calculateTotals();
}

function updateElement(previewId, inputId, defaultText, prefix = '') {
    const previewElement = document.getElementById(previewId);
    const inputElement = document.getElementById(inputId);
    
    if (previewElement && inputElement) {
        const value = inputElement.value.trim();
        if (value) {
            previewElement.innerHTML = prefix + value.replace(/\n/g, '<br>');
        } else {
            previewElement.innerHTML = defaultText;
        }
    }
}

function updateContactList(previewId, listId, prefix) {
    const previewList = document.getElementById(previewId);
    const contactList = document.getElementById(listId);
    
    if (previewList && contactList) {
        const contacts = contactList.querySelectorAll('input');
        let html = '';
        
        contacts.forEach(input => {
            if (input.value.trim()) {
                html += `<p>${prefix}${input.value}</p>`;
            }
        });
        
        previewList.innerHTML = html;
    }
}

function updateQuantityLabel(selectElement) {
    const serviceItem = selectElement.closest('.service-item');
    const quantityLabel = serviceItem.querySelector('.quantity-label');
    const rateLabel = serviceItem.querySelector('.rate-label');
    const type = selectElement.value;
    
    if (type === 'hours') {
        quantityLabel.textContent = 'Hours';
        rateLabel.textContent = 'Hourly Rate ($)';
    } else {
        quantityLabel.textContent = 'Items';
        rateLabel.textContent = 'Price ($)';
    }
}

function updateServicesTable() {
    const serviceList = document.getElementById('serviceList');
    const tableBody = document.getElementById('servicesTableBody');
    const quantityHeader = document.getElementById('quantityHeader');
    const rateHeader = document.getElementById('rateHeader');
    
    if (!serviceList || !tableBody) return;
    
    const services = serviceList.querySelectorAll('.service-item');
    let html = '';
    let hasHours = false;
    let hasItems = false;
    
    if (services.length === 0) {
        html = `
            <tr>
                <td>Sample Service</td>
                <td>1</td>
                <td>$100.00</td>
                <td>$100.00</td>
            </tr>
        `;
        quantityHeader.textContent = 'Quantity';
        if (rateHeader) rateHeader.textContent = 'Rate';
    } else {
        services.forEach(service => {
            const description = service.querySelector('textarea').value || 'Service Description';
            const quantityType = service.querySelector('.quantity-type').value;
            const quantity = parseFloat(service.querySelector('input[type="number"]').value) || 0;
            const rate = parseFloat(service.querySelectorAll('input[type="number"]')[1].value) || 0;
            const amount = quantity * rate;
            
            // Track what types we have
            if (quantityType === 'hours') hasHours = true;
            if (quantityType === 'items') hasItems = true;
            
            // Update service total
            const serviceAmountSpan = service.querySelector('.service-amount');
            if (serviceAmountSpan) {
                serviceAmountSpan.textContent = amount.toFixed(2);
            }
            
            const quantityDisplay = quantityType === 'hours' ? `${quantity} hrs` : quantity;
            const rateDisplay = quantityType === 'hours' ? `$${rate.toFixed(2)}/hr` : `$${rate.toFixed(2)}`;
            
            html += `
                <tr>
                    <td>${description}</td>
                    <td>${quantityDisplay}</td>
                    <td>${rateDisplay}</td>
                    <td>$${amount.toFixed(2)}</td>
                </tr>
            `;
        });
        
        // Update quantity header
        if (hasHours && hasItems) {
            quantityHeader.textContent = 'Qty/Hours';
        } else if (hasHours) {
            quantityHeader.textContent = 'Hours';
        } else {
            quantityHeader.textContent = 'Items';
        }
        
        // Update rate header based on quantity types
        if (rateHeader) {
            if (hasHours && hasItems) {
                rateHeader.textContent = 'Rate/Price';
            } else if (hasHours) {
                rateHeader.textContent = 'Rate';
            } else {
                rateHeader.textContent = 'Price';
            }
        }
    }
    
    tableBody.innerHTML = html;
}

function calculateTotals() {
    const serviceList = document.getElementById('serviceList');
    let subtotal = 0;
    
    if (serviceList) {
        const services = serviceList.querySelectorAll('.service-item');
        
        if (services.length === 0) {
            subtotal = 100; // Default sample amount
        } else {
            services.forEach(service => {
                const quantity = parseFloat(service.querySelector('input[type="number"]').value) || 0;
                const rate = parseFloat(service.querySelectorAll('input[type="number"]')[1].value) || 0;
                subtotal += quantity * rate;
            });
        }
    } else {
        subtotal = 100; // Default sample amount
    }
    
    const tax = subtotal * 0; // 0% tax for now
    const total = subtotal + tax;
    
    // Update summary
    document.getElementById('subtotalAmount').textContent = `$${subtotal.toFixed(2)}`;
    document.getElementById('taxAmount').textContent = `$${tax.toFixed(2)}`;
    document.getElementById('totalAmount').textContent = `$${total.toFixed(2)}`;
}

function setupModal() {
    const modal = document.getElementById('aboutModal');
    const aboutBtn = document.getElementById('aboutBtn');
    const closeBtn = modal.querySelector('.close');
    
    aboutBtn.addEventListener('click', () => {
        modal.style.display = 'block';
    });
    
    closeBtn.addEventListener('click', () => {
        modal.style.display = 'none';
    });
    
    window.addEventListener('click', (event) => {
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });
}

function exportToPDF() {
    const { jsPDF } = window.jspdf;
    const element = document.getElementById('invoicePreview');
    
    // Show loading state
    const exportBtn = document.getElementById('exportBtn');
    const originalText = exportBtn.innerHTML;
    exportBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Exporting...';
    exportBtn.disabled = true;
    
    html2canvas(element, {
        scale: 2,
        useCORS: true,
        allowTaint: true
    }).then(canvas => {
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        
        const imgWidth = 210;
        const pageHeight = 295;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        let heightLeft = imgHeight;
        
        let position = 0;
        
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
        
        while (heightLeft >= 0) {
            position = heightLeft - imgHeight;
            pdf.addPage();
            pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
            heightLeft -= pageHeight;
        }
        
        const businessName = document.getElementById('businessName').value || 'Invoice';
        const fileName = `${businessName.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_invoice.pdf`;
        
        pdf.save(fileName);
        
        // Reset button
        exportBtn.innerHTML = originalText;
        exportBtn.disabled = false;
    }).catch(error => {
        console.error('Error generating PDF:', error);
        alert('Error generating PDF. Please try again.');
        
        // Reset button
        exportBtn.innerHTML = originalText;
        exportBtn.disabled = false;
    });
}

async function saveInvoice() {
    const logoPreview = document.getElementById('logoPreview');
    const logoContainer = document.getElementById('logoContainer');
    
    const invoiceData = {
        businessName: document.getElementById('businessName').value,
        yourName: document.getElementById('yourName').value,
        businessAddress: document.getElementById('businessAddress').value,
        businessPhone: document.getElementById('businessPhone').value,
        businessEmail: document.getElementById('businessEmail').value,
        clientName: document.getElementById('clientName').value,
        clientAddress: document.getElementById('clientAddress').value,
        invoiceMonth: document.getElementById('invoiceMonth').value,
        invoiceDue: document.getElementById('invoiceDue').value,
        template: document.getElementById('templateSelect').value,
        businessNameFont: document.getElementById('businessNameFont').value,
        businessNameColor: document.getElementById('businessNameColor').value,
        businessNameShadow: document.getElementById('businessNameShadow').value,
        invoiceTitleFont: document.getElementById('invoiceTitleFont').value,
        invoiceTitleColor: document.getElementById('invoiceTitleColor').value,
        invoiceTitleShadow: document.getElementById('invoiceTitleShadow').value,
        logoX: document.getElementById('logoX').value,
        logoY: document.getElementById('logoY').value,
        logoScale: document.getElementById('logoScale').value,
        logoOpacity: document.getElementById('logoOpacity').value,
        logoLayer: document.getElementById('logoLayer').value,
        logoImage: logoPreview.src || null,
        logoVisible: logoContainer.style.display !== 'none',
        paymentTermsTitle: document.getElementById('paymentTermsTitle').value,
        paymentTermsText: document.getElementById('paymentTermsText').value,
        thankYouMessage: document.getElementById('thankYouMessage').value,
        services: [],
        phones: [],
        emails: []
    };
    
    // Collect services
    const services = document.querySelectorAll('.service-item');
    services.forEach(service => {
        invoiceData.services.push({
            description: service.querySelector('textarea').value,
            quantityType: service.querySelector('.quantity-type').value,
            quantity: service.querySelector('input[type="number"]').value,
            rate: service.querySelectorAll('input[type="number"]')[1].value
        });
    });
    
    // Collect phone numbers
    const phones = document.querySelectorAll('#phoneList input');
    phones.forEach(phone => {
        if (phone.value.trim()) {
            invoiceData.phones.push(phone.value);
        }
    });
    
    // Collect emails
    const emails = document.querySelectorAll('#emailList input');
    emails.forEach(email => {
        if (email.value.trim()) {
            invoiceData.emails.push(email.value);
        }
    });
    
    const businessName = document.getElementById('businessName').value || 'Invoice';
    const defaultName = businessName.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const dataStr = JSON.stringify(invoiceData, null, 2);
    
    // Try File System Access API first (modern browsers)
    if ('showSaveFilePicker' in window) {
        try {
            const fileHandle = await window.showSaveFilePicker({
                suggestedName: defaultName + '.ine',
                types: [{
                    description: 'Invoice files',
                    accept: { 'application/json': ['.ine'] }
                }]
            });
            const writable = await fileHandle.createWritable();
            await writable.write(dataStr);
            await writable.close();
            return;
        } catch (err) {
            if (err.name !== 'AbortError') console.error('Save failed:', err);
        }
    }
    
    // Fallback to download link
    const fileName = prompt('Enter filename:', defaultName);
    if (!fileName) return;
    
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    const link = document.createElement('a');
    link.href = URL.createObjectURL(dataBlob);
    link.download = fileName + '.ine';
    link.click();
}

function loadInvoice() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.ine,.json';
    
    input.onchange = function(event) {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                try {
                    const invoiceData = JSON.parse(e.target.result);
                    loadInvoiceData(invoiceData);
                } catch (error) {
                    alert('Error loading invoice data. Please check the file format.');
                }
            };
            reader.readAsText(file);
        }
    };
    
    input.click();
}

function updateTypography() {
    const businessNameElement = document.getElementById('previewBusinessName');
    const invoiceTitleElement = document.getElementById('invoiceTitleText');
    
    if (!businessNameElement || !invoiceTitleElement) return;
    
    // Business Name Font
    const businessNameFont = document.getElementById('businessNameFont')?.value || 'Arial';
    const fontClass = 'font-' + businessNameFont.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z-]/g, '');
    businessNameElement.className = businessNameElement.className.replace(/font-[a-z-]+/g, '') + ' ' + fontClass;
    
    // Business Name Color
    const businessNameColor = document.getElementById('businessNameColor')?.value || '#ffffff';
    businessNameElement.style.color = businessNameColor + ' !important';
    businessNameElement.style.setProperty('color', businessNameColor, 'important');
    
    // Business Name Shadow
    const businessNameShadow = document.getElementById('businessNameShadow')?.value || 'none';
    const shadowClass = 'shadow-' + businessNameShadow;
    businessNameElement.className = businessNameElement.className.replace(/shadow-[a-z-]+/g, '') + ' ' + shadowClass;
    
    // Invoice Title Font
    const invoiceTitleFont = document.getElementById('invoiceTitleFont')?.value || 'Arial';
    const titleFontClass = 'font-' + invoiceTitleFont.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z-]/g, '');
    invoiceTitleElement.className = invoiceTitleElement.className.replace(/font-[a-z-]+/g, '') + ' ' + titleFontClass;
    
    // Invoice Title Color
    const invoiceTitleColor = document.getElementById('invoiceTitleColor')?.value || '#ffffff';
    invoiceTitleElement.style.color = invoiceTitleColor + ' !important';
    invoiceTitleElement.style.setProperty('color', invoiceTitleColor, 'important');
    
    // Invoice Title Shadow
    const invoiceTitleShadow = document.getElementById('invoiceTitleShadow')?.value || 'none';
    const titleShadowClass = 'shadow-' + invoiceTitleShadow;
    invoiceTitleElement.className = invoiceTitleElement.className.replace(/shadow-[a-z-]+/g, '') + ' ' + titleShadowClass;
}

function loadInvoiceData(data) {
    // Load basic info
    document.getElementById('businessName').value = data.businessName || '';
    document.getElementById('yourName').value = data.yourName || '';
    document.getElementById('businessAddress').value = data.businessAddress || '';
    document.getElementById('businessPhone').value = data.businessPhone || '';
    document.getElementById('businessEmail').value = data.businessEmail || '';
    document.getElementById('clientName').value = data.clientName || '';
    document.getElementById('clientAddress').value = data.clientAddress || '';
    document.getElementById('invoiceMonth').value = data.invoiceMonth || '';
    document.getElementById('invoiceDue').value = data.invoiceDue || '';
    document.getElementById('templateSelect').value = data.template || 'fancy';
    
    // Load typography settings
    document.getElementById('businessNameFont').value = data.businessNameFont || 'Arial';
    document.getElementById('businessNameColor').value = data.businessNameColor || '#ffffff';
    document.getElementById('businessNameShadow').value = data.businessNameShadow || 'none';
    document.getElementById('invoiceTitleFont').value = data.invoiceTitleFont || 'Arial';
    document.getElementById('invoiceTitleColor').value = data.invoiceTitleColor || '#ffffff';
    document.getElementById('invoiceTitleShadow').value = data.invoiceTitleShadow || 'none';
    
    // Load logo settings
    document.getElementById('logoX').value = data.logoX || 50;
    document.getElementById('logoY').value = data.logoY || 10;
    document.getElementById('logoScale').value = data.logoScale || 100;
    document.getElementById('logoOpacity').value = data.logoOpacity || 100;
    document.getElementById('logoLayer').value = data.logoLayer || 'foreground';
    
    // Load logo image
    const logoPreview = document.getElementById('logoPreview');
    const logoContainer = document.getElementById('logoContainer');
    if (data.logoImage && data.logoVisible) {
        logoPreview.src = data.logoImage;
        logoContainer.style.display = 'block';
    } else {
        logoContainer.style.display = 'none';
    }
    
    // Load footer text
    document.getElementById('paymentTermsTitle').value = data.paymentTermsTitle || 'Payment Terms';
    document.getElementById('paymentTermsText').value = data.paymentTermsText || 'Payment is due within 30 days of invoice date. Late payments may incur additional fees.';
    document.getElementById('thankYouMessage').value = data.thankYouMessage || 'Thank you for your business!';
    
    // Clear existing services
    document.getElementById('serviceList').innerHTML = '';
    
    // Load services
    if (data.services && data.services.length > 0) {
        data.services.forEach(service => {
            addService();
            const lastService = document.querySelector('.service-item:last-child');
            lastService.querySelector('textarea').value = service.description || '';
            lastService.querySelector('.quantity-type').value = service.quantityType || 'items';
            lastService.querySelector('input[type="number"]').value = service.quantity || 1;
            lastService.querySelectorAll('input[type="number"]')[1].value = service.rate || 0;
            updateQuantityLabel(lastService.querySelector('.quantity-type'));
        });
    } else {
        addService();
    }
    
    // Load phone numbers
    document.getElementById('phoneList').innerHTML = '';
    if (data.phones) {
        data.phones.forEach(phone => {
            addPhone();
            const lastPhone = document.querySelector('#phoneList .contact-item:last-child input');
            lastPhone.value = phone;
        });
    }
    
    // Load emails
    document.getElementById('emailList').innerHTML = '';
    if (data.emails) {
        data.emails.forEach(email => {
            addEmail();
            const lastEmail = document.querySelector('#emailList .contact-item:last-child input');
            lastEmail.value = email;
        });
    }
    
    // Update template
    const template = data.template || 'fancy';
    document.getElementById('invoicePreview').className = `invoice-preview ${template}`;
    
    // Update typography and logo
    updateTypography();
    updateLogo();
    
    // Update preview
    updatePreview();
}