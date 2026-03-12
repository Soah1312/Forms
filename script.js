document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const form = document.getElementById('contact-form');
    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const phoneInput = document.getElementById('phone');
    const editIdInput = document.getElementById('edit-id');
    const submitBtn = document.getElementById('submit-btn');
    const contactList = document.getElementById('contact-list');
    const searchInput = document.getElementById('search');

    // State Variables
    let contacts = JSON.parse(localStorage.getItem('contacts')) || [];
    let draggedItemIndex = null;

    // Initial render
    renderContacts();

    // Event Listeners
    form.addEventListener('submit', handleFormSubmit);
    searchInput.addEventListener('input', handleSearch);

    // Form Submission Handler
    function handleFormSubmit(e) {
        e.preventDefault();

        const name = nameInput.value.trim();
        const email = emailInput.value.trim();
        const phone = phoneInput.value.trim();
        const editId = editIdInput.value;

        // Basic Validation
        if (!name || !email || !phone) {
            alert('Please fill in all fields.');
            return;
        }

        if (editId) {
            // Edit existing contact
            const index = contacts.findIndex(c => c.id === editId);
            if (index !== -1) {
                contacts[index] = { ...contacts[index], name, email, phone };
            }
            // Reset form mode
            resetForm();
        } else {
            // Add new contact
            const newContact = {
                id: Date.now().toString(),
                name,
                email,
                phone
            };
            contacts.push(newContact);
            resetForm();
        }

        saveToLocalStorage();
        renderContacts();
    }

    // Render Contacts to DOM
    function renderContacts(contactsToRender = contacts) {
        contactList.innerHTML = '';

        if (contactsToRender.length === 0) {
            contactList.innerHTML = '<p class="no-contacts">No contacts found.</p>';
            return;
        }

        contactsToRender.forEach((contact, index) => {
            const li = document.createElement('li');
            li.className = 'contact-item';
            li.draggable = true;
            li.dataset.index = index;
            li.dataset.id = contact.id;

            li.innerHTML = `
                <div class="contact-info">
                    <span class="contact-name">${escapeHTML(contact.name)}</span>
                    <div class="contact-details">
                        <span>📧 ${escapeHTML(contact.email)}</span>
                        <span>📱 ${escapeHTML(contact.phone)}</span>
                    </div>
                </div>
                <div class="contact-actions">
                    <button type="button" class="icon-btn edit-btn" onclick="editContact('${contact.id}')" title="Edit">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                    </button>
                    <button type="button" class="icon-btn delete-btn" onclick="deleteContact('${contact.id}')" title="Delete">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                    </button>
                </div>
            `;

            // Drag and Drop Event Listeners
            li.addEventListener('dragstart', handleDragStart);
            li.addEventListener('dragover', handleDragOver);
            li.addEventListener('drop', handleDrop);
            li.addEventListener('dragenter', handleDragEnter);
            li.addEventListener('dragleave', handleDragLeave);
            li.addEventListener('dragend', handleDragEnd);

            contactList.appendChild(li);
        });
    }

    // Global Functions for buttons
    window.editContact = function(id) {
        const contact = contacts.find(c => c.id === id);
        if (contact) {
            nameInput.value = contact.name;
            emailInput.value = contact.email;
            phoneInput.value = contact.phone;
            editIdInput.value = contact.id;
            
            submitBtn.textContent = 'Update Contact';
            submitBtn.classList.add('edit-mode');
            
            // Scroll to top smoothly
            window.scrollTo({ top: 0, behavior: 'smooth' });
            nameInput.focus();
        }
    };

    window.deleteContact = function(id) {
        if (confirm('Are you sure you want to delete this contact?')) {
            contacts = contacts.filter(c => c.id !== id);
            saveToLocalStorage();
            
            // Clear form if current edited item is deleted
            if (editIdInput.value === id) {
                resetForm();
            }
            
            // Re-apply search filter if active
            handleSearch();
        }
    };

    // Helper functions
    function resetForm() {
        form.reset();
        editIdInput.value = '';
        submitBtn.textContent = 'Add Contact';
        submitBtn.classList.remove('edit-mode');
    }

    function saveToLocalStorage() {
        localStorage.setItem('contacts', JSON.stringify(contacts));
    }

    function handleSearch() {
        const searchTerm = searchInput.value.toLowerCase().trim();
        if (searchTerm === '') {
            renderContacts();
            return;
        }

        const filteredContacts = contacts.filter(contact => 
            contact.name.toLowerCase().includes(searchTerm) || 
            contact.email.toLowerCase().includes(searchTerm)
        );
        
        renderContacts(filteredContacts);
    }

    // Utility to prevent XSS
    function escapeHTML(str) {
        let div = document.createElement('div');
        div.innerText = str;
        return div.innerHTML;
    }

    // --- Drag and Drop Logic --- //
    
    function handleDragStart(e) {
        // Only allow drag if not searching
        if (searchInput.value.trim() !== '') {
            e.preventDefault();
            return;
        }
        
        draggedItemIndex = Number(this.dataset.index);
        this.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/html', this.innerHTML);
    }

    function handleDragOver(e) {
        if (e.preventDefault) {
            e.preventDefault(); // Necessary to allow dropping
        }
        e.dataTransfer.dropEffect = 'move';
        return false;
    }

    function handleDragEnter(e) {
        this.style.border = '2px dashed #3b82f6';
    }

    function handleDragLeave(e) {
        this.style.border = '';
    }

    function handleDrop(e) {
        if (e.stopPropagation) {
            e.stopPropagation(); // Stops browser from redirecting
        }

        const dropIndex = Number(this.dataset.index);
        
        if (draggedItemIndex !== dropIndex && draggedItemIndex !== null) {
            // Reorder array
            const itemToMove = contacts[draggedItemIndex];
            contacts.splice(draggedItemIndex, 1);
            contacts.splice(dropIndex, 0, itemToMove);
            
            saveToLocalStorage();
            renderContacts();
        }

        this.style.border = '';
        return false;
    }

    function handleDragEnd(e) {
        this.classList.remove('dragging');
        const items = document.querySelectorAll('.contact-item');
        items.forEach(item => {
            item.style.border = '';
        });
        draggedItemIndex = null;
    }
});
