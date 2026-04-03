<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuth } from '~/composables/useAuth';
import { useSettings } from '~/composables/useSettings';
import { 
  Zap, 
  User, 
  Mail, 
  Lock, 
  LogIn, 
  UserPlus 
} from 'lucide-vue-next';

const isLogin = ref(true);
const name = ref('');
const email = ref('');
const password = ref('');
const errorMessage = ref('');

const auth = useAuth();
const { t } = useSettings();
const router = useRouter();

const toggleMode = () => {
  isLogin.value = !isLogin.value;
  errorMessage.value = '';
};

const isValidEmail = (email: string) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

const handleSubmit = () => {
  errorMessage.value = '';
  
  if (!email.value || !password.value || (!isLogin.value && !name.value)) {
    errorMessage.value = t('fillAllFields');
    return;
  }

  if (!isValidEmail(email.value)) {
    errorMessage.value = t('invalidEmail');
    return;
  }

  if (isLogin.value) {
    const res = auth.login(email.value, password.value);
    if (res.success) {
      router.push('/account');
    } else {
      errorMessage.value = t('loginFailed');
    }
  } else {
    const res = auth.register(name.value, email.value, password.value);
    if (res.success) {
      router.push('/account');
    } else {
      errorMessage.value = t('registrationFailed');
    }
  }
};
</script>

<template>
  <div class="auth-container">
    <div class="glass-panel auth-card">
      <div class="auth-header">
        <Zap class="logo-icon-svg-large" />
        <h2>{{ isLogin ? t('welcomeBack') : t('createAccount') }}</h2>
        <p>{{ isLogin ? t('signInToAccess') : t('signUpToStart') }}</p>
      </div>

      <div class="auth-form">
        <div class="form-group" v-if="!isLogin">
          <label>{{ t('displayName') }}</label>
          <div class="input-wrapper">
            <User :size="18" class="input-icon" />
            <input v-model="name" type="text" class="custom-input icon-padding" :placeholder="t('enterName')" />
          </div>
        </div>
        
        <div class="form-group">
          <label>{{ t('emailAddress') }}</label>
          <div class="input-wrapper">
            <Mail :size="18" class="input-icon" />
            <input v-model="email" type="email" class="custom-input icon-padding" placeholder="you@example.com" />
          </div>
        </div>
        
        <div class="form-group">
          <label>Password</label>
          <div class="input-wrapper">
            <Lock :size="18" class="input-icon" />
            <input v-model="password" type="password" class="custom-input icon-padding" :placeholder="t('enterPassword')" />
          </div>
        </div>

        <div v-if="errorMessage" class="error-banner">
          {{ errorMessage }}
        </div>

        <button class="action-btn w-100 text-accent mt-16" @click="handleSubmit">
          <div class="btn-content">
            <component :is="isLogin ? LogIn : UserPlus" :size="20" class="btn-icon" />
            <span>{{ isLogin ? t('account') : t('createAccount') }}</span>
          </div>
        </button>
      </div>

      <div class="auth-footer">
        <span v-if="isLogin">
          {{ t('dontHaveAccount') }} <a href="#" @click.prevent="toggleMode">{{ t('createAccount') }}</a>
        </span>
        <span v-else>
          {{ t('alreadyHaveAccount') }} <a href="#" @click.prevent="toggleMode">{{ t('account') }}</a>
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.auth-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: calc(100vh - 120px);
}

.auth-card {
  width: 100%;
  max-width: 420px;
  padding: 40px;
  border-radius: 20px;
  display: flex;
  flex-direction: column;
  gap: 32px;
}

.auth-header {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.logo-icon-svg-large {
  width: 48px;
  height: 48px;
  color: var(--accent-color);
  margin-bottom: 8px;
  filter: drop-shadow(0 0 8px var(--accent-color));
}

.auth-header h2 {
  margin: 0;
  font-size: 28px;
}

.auth-header p {
  margin: 0;
  color: var(--text-secondary);
  font-size: 15px;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-size: 13px;
  color: var(--text-secondary);
  font-weight: 500;
}

.custom-input {
  background: var(--bg-dashboard);
  color: var(--text-primary);
  border: 1px solid var(--panel-border);
  padding: 12px 16px;
  border-radius: 12px;
  font-size: 15px;
  outline: none;
  font-family: inherit;
  transition: all 0.2s ease;
}

.custom-input:focus {
  border-color: var(--accent-color);
  box-shadow: 0 0 0 1px var(--accent-color);
}

.input-wrapper {
  position: relative;
  display: flex;
  align-items: center;
}

.input-icon {
  position: absolute;
  left: 14px;
  color: var(--text-secondary);
  pointer-events: none;
}

.icon-padding {
  padding-left: 44px;
}

.error-banner {
  padding: 12px;
  background: rgba(255, 107, 107, 0.1);
  color: #ff6b6b;
  border-radius: 8px;
  font-size: 14px;
  text-align: center;
  border: 1px solid rgba(255, 107, 107, 0.2);
}

.action-btn {
  padding: 14px 20px;
  border: 1px solid var(--accent-color);
  border-radius: 12px;
  background: rgba(35, 134, 54, 0.1);
  cursor: pointer;
  font-weight: 600;
  font-size: 16px;
  transition: all 0.2s ease;
  color: var(--accent-color);
}

.action-btn:hover {
  background: rgba(35, 134, 54, 0.2);
  transform: translateY(-2px);
}

.btn-content {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}

.btn-icon {
  flex-shrink: 0;
}

.w-100 {
  width: 100%;
}

.mt-16 {
  margin-top: 16px;
}

.auth-footer {
  text-align: center;
  font-size: 14px;
  color: var(--text-secondary);
}

.auth-footer a {
  color: var(--accent-color);
  text-decoration: none;
  font-weight: 600;
  transition: opacity 0.2s;
}

.auth-footer a:hover {
  opacity: 0.8;
}
</style>
