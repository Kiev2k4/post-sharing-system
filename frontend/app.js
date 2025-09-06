// API Configuration
const API_BASE_URL = 'http://localhost:3000'; // Backend chạy trên port 3000

// Application State
class App {
    constructor() {
        this.currentUser = null;
        this.apiKey = localStorage.getItem('apiKey');
        this.posts = [];
        this.editingPostId = null;
        
        this.init();
    }

    init() {
        // Check if user is logged in
        if (this.apiKey) {
            const savedUser = localStorage.getItem('currentUser');
            if (savedUser) {
                this.currentUser = JSON.parse(savedUser);
                this.showPosts();
                this.loadPosts();
            } else {
                this.logout();
            }
        } else {
            this.showLogin();
        }

        // Setup event listeners
        this.setupEventListeners();
    }

    setupEventListeners() {
        // Login form
        document.getElementById('loginForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin(e.target);
        });

        // Register form
        document.getElementById('registerForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleRegister(e.target);
        });

        // Create post form
        document.getElementById('createPostForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleCreatePost(e.target);
        });

        // Character counter
        const contentTextarea = document.querySelector('#createPostForm textarea');
        contentTextarea.addEventListener('input', (e) => {
            const charCount = e.target.value.length;
            document.getElementById('charCount').textContent = `${charCount}/1000 ký tự`;
        });
    }

    // API Methods
    async apiRequest(method, endpoint, data = null) {
        const options = {
            method,
            headers: {
                'Content-Type': 'application/json'
            }
        };

        // Add apiKey to URL if authenticated
        let url = `${API_BASE_URL}${endpoint}`;
        if (this.apiKey && !endpoint.includes('/login') && !endpoint.includes('/register')) {
            url += `?apiKey=${this.apiKey}`;
        }

        if (data) {
            options.body = JSON.stringify(data);
        }

        try {
            const response = await fetch(url, options);
            const result = await response.json();
            
            if (!result.success) {
                throw new Error(result.error || 'Đã xảy ra lỗi');
            }
            
            return result;
        } catch (error) {
            this.showToast('error', 'Lỗi', error.message);
            throw error;
        }
    }

    // Authentication Methods
    async handleLogin(form) {
        const formData = new FormData(form);
        const data = {
            email: formData.get('email'),
            password: formData.get('password')
        };

        try {
            const result = await this.apiRequest('POST', '/users/login', data);
            
            // Save session
            this.apiKey = result.data.apiKey;
            this.currentUser = result.data.user;
            localStorage.setItem('apiKey', this.apiKey);
            localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
            
            // Show success message
            this.showToast('success', 'Thành công', 'Đăng nhập thành công!');
            
            // Navigate to posts
            this.showPosts();
            this.loadPosts();
            
            // Reset form
            form.reset();
        } catch (error) {
            console.error('Login error:', error);
        }
    }

    async handleRegister(form) {
        const formData = new FormData(form);
        const data = {
            userName: formData.get('userName'),
            email: formData.get('email'),
            password: formData.get('password')
        };

        try {
            await this.apiRequest('POST', '/users/register', data);
            
            // Show success message
            this.showToast('success', 'Thành công', 'Đăng ký thành công! Vui lòng đăng nhập.');
            
            // Navigate to login
            this.showLogin();
            
            // Reset form
            form.reset();
        } catch (error) {
            console.error('Register error:', error);
        }
    }

    logout() {
        // Clear session
        this.apiKey = null;
        this.currentUser = null;
        localStorage.removeItem('apiKey');
        localStorage.removeItem('currentUser');
        
        // Show logout message
        this.showToast('info', 'Đã đăng xuất', 'Hẹn gặp lại bạn!');
        
        // Navigate to login
        this.showLogin();
    }

    // Post Methods
    async handleCreatePost(form) {
        const formData = new FormData(form);
        const data = {
            content: formData.get('content')
        };

        try {
            await this.apiRequest('POST', '/posts', data);
            
            // Show success message
            this.showToast('success', 'Thành công', 'Đã đăng bài viết!');
            
            // Reset form
            form.reset();
            document.getElementById('charCount').textContent = '0/1000 ký tự';
            
            // Reload posts
            this.loadPosts();
        } catch (error) {
            console.error('Create post error:', error);
        }
    }

    async handleUpdatePost(postId, content) {
        try {
            await this.apiRequest('PUT', `/posts/${postId}`, { content });
            
            // Show success message
            this.showToast('success', 'Thành công', 'Đã cập nhật bài viết!');
            
            // Reset editing state
            this.editingPostId = null;
            
            // Reload posts
            this.loadPosts();
        } catch (error) {
            console.error('Update post error:', error);
        }
    }

    async loadPosts() {
        try {
            // Show loading state
            document.getElementById('loadingState').classList.remove('hidden');
            document.getElementById('postsList').innerHTML = '';
            document.getElementById('emptyState').classList.add('hidden');
            
            const result = await this.apiRequest('GET', '/posts');
            this.posts = result.data.posts;
            
            // Hide loading state
            document.getElementById('loadingState').classList.add('hidden');
            
            if (this.posts.length === 0) {
                document.getElementById('emptyState').classList.remove('hidden');
            } else {
                this.renderPosts();
            }
        } catch (error) {
            console.error('Load posts error:', error);
            document.getElementById('loadingState').classList.add('hidden');
        }
    }

    renderPosts() {
        const postsList = document.getElementById('postsList');
        
        postsList.innerHTML = this.posts.map(post => {
            const isOwner = this.currentUser && post.userId === this.currentUser._id;
            const isEditing = this.editingPostId === post._id;
            
            return `
                <div class="bg-white rounded-xl shadow-lg p-6 post-card ${isEditing ? 'edit-mode' : ''}">
                    <div class="flex justify-between items-start mb-4">
                        <div>
                            <h4 class="font-semibold text-lg text-gray-800">
                                ${post.author ? post.author.userName : 'Unknown User'}
                            </h4>
                            <p class="text-sm text-gray-500">
                                ${new Date(post.createdAt).toLocaleString('vi-VN')}
                            </p>
                        </div>
                        ${isOwner && !isEditing ? `
                            <button 
                                onclick="app.startEditing('${post._id}')"
                                class="text-blue-500 hover:text-blue-700 p-2"
                                title="Chỉnh sửa"
                            >
                                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                                        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z">
                                    </path>
                                </svg>
                            </button>
                        ` : ''}
                    </div>
                    
                    ${isEditing ? `
                        <div class="space-y-4">
                            <textarea
                                id="edit-${post._id}"
                                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                                rows="4"
                                maxlength="1000"
                            >${post.content}</textarea>
                            <div class="flex space-x-2">
                                <button
                                    onclick="app.saveEdit('${post._id}')"
                                    class="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 font-semibold"
                                >
                                    Lưu
                                </button>
                                <button
                                    onclick="app.cancelEdit()"
                                    class="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 font-semibold"
                                >
                                    Hủy
                                </button>
                            </div>
                        </div>
                    ` : `
                        <p class="text-gray-700 whitespace-pre-wrap">${post.content}</p>
                    `}
                    
                    ${post.updatedAt !== post.createdAt && !isEditing ? `
                        <p class="text-xs text-gray-400 mt-4">
                            Đã chỉnh sửa: ${new Date(post.updatedAt).toLocaleString('vi-VN')}
                        </p>
                    ` : ''}
                </div>
            `;
        }).join('');
    }

    startEditing(postId) {
        this.editingPostId = postId;
        this.renderPosts();
    }

    cancelEdit() {
        this.editingPostId = null;
        this.renderPosts();
    }

    async saveEdit(postId) {
        const textarea = document.getElementById(`edit-${postId}`);
        const content = textarea.value.trim();
        
        if (!content) {
            this.showToast('error', 'Lỗi', 'Nội dung không được để trống!');
            return;
        }
        
        await this.handleUpdatePost(postId, content);
    }

    // UI Methods
    showLogin() {
        document.getElementById('loginView').classList.remove('hidden');
        document.getElementById('registerView').classList.add('hidden');
        document.getElementById('postsView').classList.add('hidden');
        document.getElementById('navbar').classList.add('hidden');
    }

    showRegister() {
        document.getElementById('loginView').classList.add('hidden');
        document.getElementById('registerView').classList.remove('hidden');
        document.getElementById('postsView').classList.add('hidden');
        document.getElementById('navbar').classList.add('hidden');
    }

    showPosts() {
        document.getElementById('loginView').classList.add('hidden');
        document.getElementById('registerView').classList.add('hidden');
        document.getElementById('postsView').classList.remove('hidden');
        document.getElementById('navbar').classList.remove('hidden');
        
        // Update user info in navbar
        if (this.currentUser) {
            document.getElementById('userInfo').textContent = 
                `👋 Xin chào, ${this.currentUser.userName}`;
        }
    }

    showToast(type, title, message) {
        const toast = document.getElementById('toast');
        const toastIcon = document.getElementById('toastIcon');
        const toastMessage = document.getElementById('toastMessage');
        const toastDescription = document.getElementById('toastDescription');
        
        // Set icon based on type
        const icons = {
            success: '<span class="text-green-500 text-2xl">✓</span>',
            error: '<span class="text-red-500 text-2xl">✗</span>',
            info: '<span class="text-blue-500 text-2xl">ℹ</span>'
        };
        
        toastIcon.innerHTML = icons[type] || icons.info;
        toastMessage.textContent = title;
        toastDescription.textContent = message;
        
        // Show toast
        toast.classList.add('toast-show');
        
        // Hide after 3 seconds
        setTimeout(() => {
            toast.classList.remove('toast-show');
        }, 3000);
    }
}

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.app = new App();
});