// script.js

// ==== State Management ====
class LibraryDB {
    static init() {
        if (!localStorage.getItem('books')) {
            localStorage.setItem('books', JSON.stringify([
                { id: '1', title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', isAvailable: true },
                { id: '2', title: '1984', author: 'George Orwell', isAvailable: true },
                { id: '3', title: 'To Kill a Mockingbird', author: 'Harper Lee', isAvailable: true },
                { id: '4', title: 'Pride and Prejudice', author: 'Jane Austen', isAvailable: true },
                { id: '5', title: 'The Catcher in the Rye', author: 'J.D. Salinger', isAvailable: true }
            ]));
        }
        if (!localStorage.getItem('users')) {
            localStorage.setItem('users', JSON.stringify([]));
        }
        if (!localStorage.getItem('borrowRecords')) {
            localStorage.setItem('borrowRecords', JSON.stringify([]));
        }
        if (!localStorage.getItem('currentUser')) {
            localStorage.setItem('currentUser', JSON.stringify(null));
        }
    }

    static getBooks() { return JSON.parse(localStorage.getItem('books')); }
    static setBooks(books) { localStorage.setItem('books', JSON.stringify(books)); }
    static getUsers() { return JSON.parse(localStorage.getItem('users')); }
    static setUsers(users) { localStorage.setItem('users', JSON.stringify(users)); }
    static getBorrowRecords() { return JSON.parse(localStorage.getItem('borrowRecords')); }
    static setBorrowRecords(records) { localStorage.setItem('borrowRecords', JSON.stringify(records)); }
    static getCurrentUser() { return JSON.parse(localStorage.getItem('currentUser')); }
    static setCurrentUser(user) { localStorage.setItem('currentUser', JSON.stringify(user)); }
}

// ==== Main Application App Object ====
const app = {
    authMode: 'login', // 'login' or 'signup'
    currentRole: null, // 'admin' or 'user'
    
    init() {
        LibraryDB.init();
        this.checkAuth();
    },

    // ==== Navigation & UI Utilities ====
    navigateTo(screenId) {
        document.querySelectorAll('.screen').forEach(el => el.classList.remove('active'));
        document.getElementById(screenId).classList.add('active');

        const nav = document.getElementById('main-nav');
        if (screenId === 'screen-landing' || screenId === 'screen-auth') {
            nav.classList.add('hidden');
        } else {
            nav.classList.remove('hidden');
            const currentUser = LibraryDB.getCurrentUser();
            const roleText = currentUser && currentUser.role === 'admin' ? 'Admin' : (currentUser ? currentUser.fullName : '');
            document.getElementById('nav-user-greeting').innerText = `Hello, ${roleText}`;
        }
    },

    showToast(message, type = 'success') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `<i class="fa-solid fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'circle-exclamation' : 'info-circle'}"></i> ${message}`;
        container.appendChild(toast);
        
        setTimeout(() => {
            if(container.contains(toast)) {
                toast.remove();
            }
        }, 3000);
    },

    // ==== Authentication ====
    navigateToLogin(role) {
        this.currentRole = role;
        this.authMode = 'login';
        document.getElementById('auth-role').value = role;
        
        // Reset form
        document.getElementById('auth-form').reset();
        
        const title = document.getElementById('auth-title');
        const signupGroup = document.querySelector('.sign-up-only');
        const toggleContainer = document.getElementById('auth-toggle-container');
        const hint = document.getElementById('admin-credentials-hint');

        if (role === 'admin') {
            title.innerText = 'Admin Login';
            signupGroup.classList.add('hidden');
            toggleContainer.classList.add('hidden');
            hint.classList.remove('hidden');
        } else {
            title.innerText = 'User Login';
            signupGroup.classList.add('hidden');
            toggleContainer.classList.remove('hidden');
            hint.classList.add('hidden');
            document.getElementById('auth-toggle-text').innerText = "Don't have an account?";
            document.getElementById('auth-toggle-link').innerText = "Sign Up";
        }
        
        this.navigateTo('screen-auth');
    },

    toggleAuthMode() {
        this.authMode = this.authMode === 'login' ? 'signup' : 'login';
        const title = document.getElementById('auth-title');
        const signupGroup = document.querySelector('.sign-up-only');
        const toggleBtn = document.getElementById('auth-submit-btn');
        
        // Form reset on toggle
        document.getElementById('auth-form').reset();
        
        if (this.authMode === 'signup') {
            title.innerText = 'User Sign Up';
            signupGroup.classList.remove('hidden');
            document.getElementById('auth-fullname').required = true;
            document.getElementById('auth-toggle-text').innerText = "Already have an account?";
            document.getElementById('auth-toggle-link').innerText = "Login";
            toggleBtn.innerText = "Sign Up";
        } else {
            title.innerText = 'User Login';
            signupGroup.classList.add('hidden');
            document.getElementById('auth-fullname').required = false;
            document.getElementById('auth-toggle-text').innerText = "Don't have an account?";
            document.getElementById('auth-toggle-link').innerText = "Sign Up";
            toggleBtn.innerText = "Login";
        }
    },

    handleAuth(e) {
        e.preventDefault();
        const role = document.getElementById('auth-role').value;
        const uName = document.getElementById('auth-username').value.trim();
        const pass = document.getElementById('auth-password').value;
        
        if (role === 'admin') {
            if (uName === 'admin' && pass === 'admin123') {
                LibraryDB.setCurrentUser({ username: 'admin', role: 'admin' });
                this.showToast('Login successful!');
                this.loadAdminDashboard();
            } else {
                this.showToast('Invalid admin credentials!', 'error');
            }
        } else {
            const users = LibraryDB.getUsers();
            if (this.authMode === 'signup') {
                const fullName = document.getElementById('auth-fullname').value.trim();
                if(users.find(u => u.username === uName)) {
                    this.showToast('Username already exists!', 'error');
                    return;
                }
                const newUser = { username: uName, password: pass, fullName: fullName, role: 'user' };
                users.push(newUser);
                LibraryDB.setUsers(users);
                LibraryDB.setCurrentUser(newUser);
                this.showToast('Account created successfully!');
                this.loadUserDashboard();
            } else {
                const user = users.find(u => u.username === uName && u.password === pass);
                if (user) {
                    LibraryDB.setCurrentUser(user);
                    this.showToast('Login successful!');
                    this.loadUserDashboard();
                } else {
                    this.showToast('Invalid username or password!', 'error');
                }
            }
        }
    },

    logout() {
        LibraryDB.setCurrentUser(null);
        this.navigateTo('screen-landing');
        this.showToast('Logged out successfully');
    },

    checkAuth() {
        const user = LibraryDB.getCurrentUser();
        if (user) {
            if (user.role === 'admin') this.loadAdminDashboard();
            else this.loadUserDashboard();
        } else {
            this.navigateTo('screen-landing');
        }
    },

    // ==== Admin Features ====
    loadAdminDashboard() {
        this.navigateTo('screen-admin');
        this.renderAdminStats();
        this.renderAdminBooks();
        this.renderAdminBorrowed();
    },

    switchAdminTab(tab) {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        
        document.getElementById(`tab-${tab}`).classList.add('active');
        document.getElementById(`admin-tab-${tab}`).classList.add('active');
    },

    renderAdminStats() {
        const books = LibraryDB.getBooks();
        const borrowed = books.filter(b => !b.isAvailable).length;
        document.getElementById('stat-total-books').innerText = books.length;
        document.getElementById('stat-available-books').innerText = books.length - borrowed;
        document.getElementById('stat-borrowed-books').innerText = borrowed;
    },

    handleAddBook(e) {
        e.preventDefault();
        const title = document.getElementById('book-title').value.trim();
        const author = document.getElementById('book-author').value.trim();
        
        const books = LibraryDB.getBooks();
        const newBook = {
            id: Date.now().toString(),
            title,
            author,
            isAvailable: true
        };
        
        books.push(newBook);
        LibraryDB.setBooks(books);
        
        document.getElementById('add-book-form').reset();
        this.showToast('Book added successfully!');
        this.renderAdminStats();
        this.renderAdminBooks();
    },

    renderAdminBooks() {
        const books = LibraryDB.getBooks();
        const searchQ = document.getElementById('admin-search-books').value.toLowerCase();
        const tbody = document.getElementById('admin-books-tbody');
        
        tbody.innerHTML = '';
        
        const filtered = books.filter(b => b.title.toLowerCase().includes(searchQ) || b.author.toLowerCase().includes(searchQ));
        
        filtered.forEach(book => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${book.title}</td>
                <td>${book.author}</td>
                <td>
                    <span class="badge ${book.isAvailable ? 'badge-success' : 'badge-warning'}">
                        ${book.isAvailable ? 'Available' : 'Borrowed'}
                    </span>
                </td>
                <td>
                    <div class="action-btns">
                        <button class="btn btn-small btn-outline" onclick="app.openEditModal('${book.id}')"><i class="fa-solid fa-edit"></i></button>
                        <button class="btn btn-small btn-danger" onclick="app.deleteBook('${book.id}')" ${!book.isAvailable ? 'disabled' : ''}><i class="fa-solid fa-trash"></i></button>
                    </div>
                </td>
            `;
            tbody.appendChild(tr);
        });
    },

    deleteBook(id) {
        if(confirm('Are you sure you want to delete this book?')) {
            let books = LibraryDB.getBooks();
            books = books.filter(b => b.id !== id);
            LibraryDB.setBooks(books);
            this.showToast('Book deleted');
            this.renderAdminStats();
            this.renderAdminBooks();
            if (LibraryDB.getCurrentUser() && LibraryDB.getCurrentUser().role === 'user') {
                this.renderUserBooks(); // just in case
            }
        }
    },

    openEditModal(id) {
        const book = LibraryDB.getBooks().find(b => b.id === id);
        if(book) {
            document.getElementById('edit-book-id').value = book.id;
            document.getElementById('edit-book-title').value = book.title;
            document.getElementById('edit-book-author').value = book.author;
            document.getElementById('edit-book-modal').classList.add('active');
        }
    },

    handleEditBookSubmit(e) {
        e.preventDefault();
        const id = document.getElementById('edit-book-id').value;
        const title = document.getElementById('edit-book-title').value.trim();
        const author = document.getElementById('edit-book-author').value.trim();
        
        const books = LibraryDB.getBooks();
        const index = books.findIndex(b => b.id === id);
        if(index > -1) {
            books[index].title = title;
            books[index].author = author;
            LibraryDB.setBooks(books);
            this.showToast('Book updated');
            this.closeModal('edit-book-modal');
            this.renderAdminBooks();
        }
    },

    renderAdminBorrowed() {
        const records = LibraryDB.getBorrowRecords().filter(r => !r.returned);
        const books = LibraryDB.getBooks();
        const tbody = document.getElementById('admin-borrowed-tbody');
        
        tbody.innerHTML = '';
        
        records.forEach(req => {
            const book = books.find(b => b.id === req.bookId);
            if(!book) return;

            const due = new Date(req.dueDate);
            const today = new Date();
            const diffTime = due - today;
            const diffDays = diffTime / (1000 * 60 * 60 * 24);
            
            let statusBadge = '';
            if (diffDays < 0 && due.getDate() !== today.getDate()) {
                 statusBadge = '<span class="badge badge-danger">Overdue</span>';
            } else if (diffDays <= 2) {
                statusBadge = '<span class="badge badge-warning">Due Soon</span>';
            } else {
                statusBadge = '<span class="badge badge-info">On Loan</span>';
            }

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${book.title}</strong><br><small style="color: var(--text-secondary);">${book.author}</small></td>
                <td>${req.username}</td>
                <td>${new Date(req.dueDate).toLocaleDateString()} <br> <div style="margin-top: 5px;">${statusBadge}</div></td>
            `;
            tbody.appendChild(tr);
        });
    },

    // ==== User Features ====
    loadUserDashboard() {
        this.navigateTo('screen-user');
        this.renderUserBooks();
        this.renderUserBorrowed();
        this.checkUserNotifications();
    },

    renderUserBooks() {
        const books = LibraryDB.getBooks();
        const searchQ = document.getElementById('user-search-books').value.toLowerCase();
        const grid = document.getElementById('user-books-grid');
        
        grid.innerHTML = '';
        
        const filtered = books.filter(b => b.title.toLowerCase().includes(searchQ) || b.author.toLowerCase().includes(searchQ));
        
        filtered.forEach(book => {
            const div = document.createElement('div');
            div.className = 'book-card';
            
            const btnHtml = book.isAvailable 
                ? `<button class="btn btn-primary btn-block btn-small" onclick="app.openBorrowModal('${book.id}', '${book.title.replace(/'/g, "\\'")}')">Borrow Book</button>`
                : `<button class="btn btn-outline btn-block btn-small" disabled>Unavailable</button>`;
                
            div.innerHTML = `
                <div>
                    <div class="book-card-title">${book.title}</div>
                    <div class="book-card-author"><i class="fa-solid fa-user-pen"></i> ${book.author}</div>
                </div>
                ${btnHtml}
            `;
            grid.appendChild(div);
        });
    },

    openBorrowModal(id, title) {
        // Check limit
        const user = LibraryDB.getCurrentUser();
        const records = LibraryDB.getBorrowRecords().filter(r => r.username === user.username && !r.returned);
        if (records.length >= 3) {
            this.showToast('Borrow limit reached! Max 3 books allowed.', 'error');
            return;
        }

        document.getElementById('borrow-book-id').value = id;
        document.getElementById('borrow-book-display-title').innerText = `Borrowing: ${title}`;
        
        // Set default minimum date to today
        const dtToday = new Date().toISOString().split('T')[0];
        document.getElementById('borrow-deadline').setAttribute('min', dtToday);
        document.getElementById('borrow-deadline').value = '';

        document.getElementById('borrow-book-modal').classList.add('active');
    },

    handleBorrowSubmit(e) {
        e.preventDefault();
        const bookId = document.getElementById('borrow-book-id').value;
        const dueDate = document.getElementById('borrow-deadline').value;
        const user = LibraryDB.getCurrentUser();

        if(!dueDate) return;

        // Transaction
        const books = LibraryDB.getBooks();
        const records = LibraryDB.getBorrowRecords();
        
        const bookIndex = books.findIndex(b => b.id === bookId);
        if(bookIndex > -1 && books[bookIndex].isAvailable) {
            books[bookIndex].isAvailable = false;
            
            records.push({
                recordId: Date.now().toString(),
                bookId: bookId,
                username: user.username,
                borrowDate: new Date().toISOString(),
                dueDate: new Date(dueDate).toISOString(),
                returned: false
            });

            LibraryDB.setBooks(books);
            LibraryDB.setBorrowRecords(records);

            this.showToast('Book borrowed successfully!');
            this.closeModal('borrow-book-modal');
            this.loadUserDashboard();
        } else {
            this.showToast('Book is no longer available', 'error');
            this.closeModal('borrow-book-modal');
            this.loadUserDashboard();
        }
    },

    returnBook(recordId) {
        if(confirm('Return this book?')) {
            const records = LibraryDB.getBorrowRecords();
            const books = LibraryDB.getBooks();
            
            const rIndex = records.findIndex(r => r.recordId === recordId);
            if(rIndex > -1) {
                records[rIndex].returned = true;
                
                const bIndex = books.findIndex(b => b.id === records[rIndex].bookId);
                if(bIndex > -1) {
                    books[bIndex].isAvailable = true;
                }
                
                LibraryDB.setBooks(books);
                LibraryDB.setBorrowRecords(records);
                
                this.showToast('Book returned');
                this.loadUserDashboard();
            }
        }
    },

    renderUserBorrowed() {
        const user = LibraryDB.getCurrentUser();
        if(!user) return;

        const records = LibraryDB.getBorrowRecords().filter(r => r.username === user.username && !r.returned);
        const books = LibraryDB.getBooks();
        const list = document.getElementById('user-borrowed-list');
        
        document.getElementById('user-borrow-limit').innerText = `Borrowed: ${records.length}/3`;
        if (records.length >= 3) {
            document.getElementById('user-borrow-limit').classList.replace('badge-info', 'badge-warning');
        } else {
            document.getElementById('user-borrow-limit').classList.replace('badge-warning', 'badge-info');
        }
        
        list.innerHTML = '';

        if(records.length === 0) {
            list.innerHTML = '<p style="color: var(--text-secondary);">You haven\'t borrowed any books yet. Grab one from the available list!</p>';
            return;
        }

        records.forEach(req => {
            const book = books.find(b => b.id === req.bookId);
            if(!book) return;

            const due = new Date(req.dueDate);
            const today = new Date();
            today.setHours(0,0,0,0);
            const dueReset = new Date(due);
            dueReset.setHours(0,0,0,0);
            
            const diffDays = Math.round((dueReset - today) / (1000 * 60 * 60 * 24));
            
            let dateClass = '';
            let dateText = `Due: ${due.toLocaleDateString()}`;
            
            if (diffDays < 0) {
                dateClass = 'overdue';
            } else if (diffDays <= 2) {
                dateClass = 'due-soon';
            }

            const div = document.createElement('div');
            div.className = 'borrowed-item';
            div.innerHTML = `
                <div class="borrowed-info">
                    <div>
                        <div class="borrowed-title">${book.title}</div>
                        <div class="borrowed-meta">
                            <span>Author: ${book.author}</span>
                            <span class="${dateClass}"><i class="fa-regular fa-clock"></i> ${dateText}</span>
                        </div>
                    </div>
                    <button class="btn btn-success btn-small" onclick="app.returnBook('${req.recordId}')">Return</button>
                </div>
            `;
            list.appendChild(div);
        });
    },

    checkUserNotifications() {
        const user = LibraryDB.getCurrentUser();
        if(!user) return;

        const records = LibraryDB.getBorrowRecords().filter(r => r.username === user.username && !r.returned);
        const books = LibraryDB.getBooks();
        const notifyArea = document.getElementById('user-notifications');
        notifyArea.innerHTML = '';

        records.forEach(req => {
            const due = new Date(req.dueDate);
            const today = new Date();
            today.setHours(0,0,0,0);
            const dueReset = new Date(due);
            dueReset.setHours(0,0,0,0);
            
            const diffDays = Math.round((dueReset - today) / (1000 * 60 * 60 * 24));
            const book = books.find(b => b.id === req.bookId);

            if(!book) return;

            if (diffDays < 0) {
                notifyArea.innerHTML += `
                    <div class="alert-box alert-danger">
                        <i class="fa-solid fa-triangle-exclamation"></i>
                        <div><strong>Overdue!</strong> Please return "<i>${book.title}</i>" immediately.</div>
                    </div>
                `;
            } else if (diffDays === 0) {
                notifyArea.innerHTML += `
                    <div class="alert-box alert-warning">
                        <i class="fa-solid fa-clock"></i>
                        <div><strong>Due Today!</strong> Please return "<i>${book.title}</i>" today.</div>
                    </div>
                `;
            } else if (diffDays <= 2) {
                notifyArea.innerHTML += `
                    <div class="alert-box alert-warning">
                        <i class="fa-solid fa-clock"></i>
                        <div><strong>Due Soon!</strong> "<i>${book.title}</i>" is due in ${diffDays} day(s).</div>
                    </div>
                `;
            }
        });
    },

    // ==== Utilities ====
    closeModal(modalId) {
        document.getElementById(modalId).classList.remove('active');
    }
};

// Initialize app when DOM is fully loaded
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});
