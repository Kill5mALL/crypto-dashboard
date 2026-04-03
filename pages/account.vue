<template>
  <div class="account-page">
    <div class="header-section">
      <div>
        <h1 class="page-title">{{ t('personalAccount') }}</h1>
        <p class="page-subtitle">{{ t('manageProfile') }}</p>
      </div>
    </div>
    
    <div class="account-content">
      <!-- Profile Section -->
      <div class="glass-panel profile-card">
        <div class="profile-header">
          <div 
            class="avatar-large" 
            :style="profile.avatarUrl ? `background-image: url(${profile.avatarUrl}); background-size: cover; background-position: center;` : ''"
          >
            <span v-if="!profile.avatarUrl" class="initials">{{ initials }}</span>
          </div>
          
          <div class="profile-info" v-if="!isEditing">
            <h2>{{ profile.name || t('anonymous') }}</h2>
            <p>{{ profile.email || t('noEmail') }}</p>
            <span class="status-badge">
              <CheckCircle :size="14" />
              {{ t('verified') }}
            </span>
          </div>
          
          <div class="profile-info edit-form" v-else>
            <div class="form-group">
              <label>{{ t('displayName') }}</label>
              <input v-model="editForm.name" class="custom-input" :placeholder="t('displayName')" />
            </div>
            <div class="form-group">
              <label>{{ t('emailAddress') }}</label>
              <input v-model="editForm.email" type="email" class="custom-input" :placeholder="t('emailAddress')" />
            </div>
            <div class="form-group">
              <label>{{ t('avatar') }}</label>
              <div class="avatar-upload-actions">
                <input type="file" accept="image/*" ref="fileInput" class="hidden-input" @change="handleFileUpload" />
                <button class="action-btn-outline" @click="triggerFileUpload">
                  <Upload :size="16" />
                  {{ t('uploadImage') }}
                </button>
                <div v-if="editForm.avatarUrl" class="avatar-preview-small" :style="`background-image: url(${editForm.avatarUrl})`"></div>
                <button v-if="editForm.avatarUrl" class="action-btn-text text-red" @click="editForm.avatarUrl = ''">
                  <Trash2 :size="16" />
                  {{ t('remove') }}
                </button>
              </div>
            </div>
            <div v-if="errorMessage" style="color: #ff6b6b; font-size: 13px; margin-top: 4px;">
              {{ errorMessage }}
            </div>
          </div>

          <div v-if="!isEditing" class="profile-actions">
            <button class="action-btn text-accent" @click="startEdit">
              <Edit3 :size="18" />
              {{ t('editProfile') }}
            </button>
            <button class="action-btn-outline ml-12" @click="handleLogout">
              <LogOut :size="18" />
              {{ t('logout') }}
            </button>
          </div>
          <div v-else class="edit-actions">
            <button class="action-btn-outline" @click="cancelEdit">
              <X :size="18" />
              {{ t('cancel') }}
            </button>
            <button class="action-btn text-accent" @click="saveEdit">
              <CheckIcon :size="18" />
              {{ t('save') }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useProfile } from '~/composables/useProfile';
import { useAuth } from '~/composables/useAuth';
import { useSettings } from '~/composables/useSettings';
import { 
  CheckCircle, 
  Upload, 
  Trash2, 
  Edit3, 
  LogOut, 
  X, 
  CheckIcon 
} from 'lucide-vue-next';

definePageMeta({
  middleware: 'auth'
});

const profile = useProfile();
const { logout } = useAuth();
const { t } = useSettings();
const router = useRouter();
const isEditing = ref(false);

const editForm = ref({ name: '', email: '', avatarUrl: '' });
const fileInput = ref<HTMLInputElement | null>(null);
const errorMessage = ref('');

const initials = computed(() => {
  if (!profile.value.name) return '??';
  const parts = profile.value.name.split(' ');
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return profile.value.name.substring(0, 2).toUpperCase();
});

const startEdit = () => {
  editForm.value = { ...profile.value };
  errorMessage.value = '';
  isEditing.value = true;
};

const isValidEmail = (email: string) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

const saveEdit = () => {
  errorMessage.value = '';
  if (editForm.value.email && !isValidEmail(editForm.value.email)) {
    errorMessage.value = 'Please enter a valid email address.';
    return;
  }
  profile.value = { ...editForm.value };
  isEditing.value = false;
};

const cancelEdit = () => {
  errorMessage.value = '';
  isEditing.value = false;
};

const triggerFileUpload = () => {
  if (fileInput.value) {
    fileInput.value.click();
  }
};

const handleFileUpload = (event: Event) => {
  const target = event.target as HTMLInputElement;
  if (target.files && target.files.length > 0) {
    const file = target.files[0];
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result && typeof e.target.result === 'string') {
        editForm.value.avatarUrl = e.target.result;
      }
    };
    reader.readAsDataURL(file);
  }
};

const handleLogout = () => {
  logout();
  router.push('/login');
};
</script>

<style scoped>
.account-page {
  display: flex;
  flex-direction: column;
  gap: 32px;
  padding-bottom: 40px;
}

.header-section {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}

.page-title {
  font-size: 28px;
  margin-bottom: 4px;
}

.page-subtitle {
  color: var(--text-secondary);
  margin: 0;
}

.account-content {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.profile-card {
  padding: 32px;
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.profile-header {
  display: flex;
  align-items: center;
  gap: 24px;
}

.avatar-large {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--accent-color), #238636);
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 20px rgba(35, 134, 54, 0.3);
  flex-shrink: 0;
}

.initials {
  font-size: 28px;
  font-weight: 700;
  color: white;
}

.profile-info {
  flex: 1;
}

.profile-info h2 {
  margin: 0;
  font-size: 24px;
}

.profile-info p {
  margin: 4px 0 8px 0;
  color: var(--text-secondary);
}

.status-badge {
  display: inline-block;
  padding: 4px 10px;
  background: rgba(35, 134, 54, 0.15);
  color: #3fb950;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  margin-top: 4px;
}

.edit-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.form-group label {
  font-size: 12px;
  color: var(--text-secondary);
  font-weight: 500;
}

.custom-input {
  background: var(--bg-dashboard);
  color: var(--text-primary);
  border: 1px solid var(--panel-border);
  padding: 10px 14px;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
  font-family: inherit;
  width: 100%;
  max-width: 320px;
  transition: all 0.2s ease;
}

.custom-input:focus {
  border-color: var(--accent-color);
  box-shadow: 0 0 0 1px var(--accent-color);
}

.avatar-upload-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.hidden-input {
  display: none;
}

.avatar-preview-small {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background-size: cover;
  background-position: center;
  border: 1px solid var(--panel-border);
}

.edit-actions {
  display: flex;
  gap: 12px;
}

.action-btn {
  padding: 10px 20px;
  border: 1px solid var(--panel-border);
  border-radius: 12px;
  background: var(--panel-bg);
  cursor: pointer;
  font-weight: 600;
  transition: all 0.2s ease;
  color: var(--text-primary);
}

.action-btn:hover {
  background: rgba(255, 255, 255, 0.1);
  transform: translateY(-2px);
}

.action-btn.text-accent {
  color: var(--accent-color);
  border-color: var(--accent-color);
  background: rgba(35, 134, 54, 0.1);
}

.profile-actions {
  display: flex;
  align-items: center;
}

.ml-12 {
  margin-left: 12px;
}

.action-btn-outline {
  padding: 10px 16px;
  border: 1px solid var(--panel-border);
  border-radius: 8px;
  background: transparent;
  color: var(--text-primary);
  cursor: pointer;
  font-weight: 500;
  transition: all 0.2s ease;
  text-align: center;
}

.action-btn-outline:hover {
  background: rgba(255, 255, 255, 0.05);
  border-color: var(--text-secondary);
}

.action-btn, .action-btn-outline, .action-btn-text, .status-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.action-btn-text {
  background: transparent;
  border: none;
  color: var(--text-secondary);
  font-weight: 500;
  cursor: pointer;
  transition: color 0.2s ease;
}

.action-btn-text:hover {
  color: var(--text-primary);
}

.action-btn-text.text-red:hover {
  color: #ff6b6b;
}

.mt-16 {
  margin-top: 16px;
}
</style>
