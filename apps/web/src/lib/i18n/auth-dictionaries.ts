import type { Locale } from './constants';

export interface AuthDictionary {
  brand: string;
  brandHomeAria: string;
  languageLabel: string;
  skipToContent: string;
  showPassword: string;
  hidePassword: string;
  redirectingToGoogle: string;
  validation: {
    nameRequired: string;
    emailRequired: string;
    emailInvalid: string;
    passwordRequired: string;
    passwordRequirements: string;
  };
  passwordChecklist: {
    title: string;
    minLength: string;
    uppercase: string;
    number: string;
    specialChar: string;
    strengthLabels: [string, string, string, string, string];
    metSr: string;
    unmetSr: string;
  };
  register: {
    pageTitle: string;
    title: string;
    subtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    submit: string;
    submitting: string;
    orContinueWith: string;
    continueWithGoogle: string;
    haveAccount: string;
    signInLink: string;
    duplicateEmailError: string;
    genericError: string;
  };
  login: {
    pageTitle: string;
    title: string;
    subtitle: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    rememberMeLabel: string;
    rememberMeHint: string;
    forgotPassword: string;
    submit: string;
    submitting: string;
    orContinueWith: string;
    continueWithGoogle: string;
    noAccount: string;
    createAccountLink: string;
    sessionExpiredNotice: string;
    invalidCredentialsError: string;
    oauthFailedError: string;
    genericError: string;
  };
  forgotPassword: {
    title: string;
    subtitle: string;
    emailLabel: string;
    emailPlaceholder: string;
    submit: string;
    submitting: string;
    successTitle: string;
    successDescription: string;
    backToLogin: string;
    genericError: string;
  };
  resetPassword: {
    title: string;
    subtitle: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    submit: string;
    submitting: string;
    successTitle: string;
    successDescription: string;
    goToLogin: string;
    missingTokenTitle: string;
    missingTokenDescription: string;
    invalidOrExpiredError: string;
    requestNewLink: string;
    genericError: string;
    backToLogin: string;
  };
  dashboard: {
    checkingSession: string;
    welcomeBack: string;
    signedInAs: string;
    logout: string;
    loggingOut: string;
    themeDark: string;
    themeLight: string;
    temperatureUnitAria: string;
    languageAria: string;
    themeAria: string;
    preferencesSaveError: string;
    skipToContent: string;
    openMenu: string;
    closeMenu: string;
  };
}

const ptBR: AuthDictionary = {
  brand: 'Weather App',
  brandHomeAria: 'Weather App — página inicial',
  languageLabel: 'Idioma',
  skipToContent: 'Pular para o conteúdo principal',
  showPassword: 'Mostrar senha',
  hidePassword: 'Ocultar senha',
  redirectingToGoogle: 'Redirecionando para o Google...',
  validation: {
    nameRequired: 'Informe seu nome.',
    emailRequired: 'Informe seu e-mail.',
    emailInvalid: 'Informe um endereço de e-mail válido.',
    passwordRequired: 'Informe sua senha.',
    passwordRequirements:
      'A senha precisa atender a todos os requisitos abaixo.',
  },
  passwordChecklist: {
    title: 'Requisitos da senha',
    minLength: 'Pelo menos 8 caracteres',
    uppercase: 'Pelo menos 1 letra maiúscula (A–Z)',
    number: 'Pelo menos 1 número (0–9)',
    specialChar: 'Pelo menos 1 caractere especial (!@#$...)',
    strengthLabels: ['Muito fraca', 'Fraca', 'Razoável', 'Quase lá', 'Forte'],
    metSr: 'Requisito atendido:',
    unmetSr: 'Requisito pendente:',
  },
  register: {
    pageTitle: 'Criar conta — Weather App',
    title: 'Criar sua conta',
    subtitle:
      'Comece a salvar seus locais favoritos e acompanhar a previsão de 5 dias.',
    nameLabel: 'Nome',
    namePlaceholder: 'Maria Silva',
    emailLabel: 'E-mail',
    emailPlaceholder: 'voce@exemplo.com',
    passwordLabel: 'Senha',
    passwordPlaceholder: 'Crie uma senha forte',
    submit: 'Criar conta e entrar',
    submitting: 'Criando conta...',
    orContinueWith: 'ou continue com',
    continueWithGoogle: 'Continuar com Google',
    haveAccount: 'Já possui uma conta?',
    signInLink: 'Entrar',
    duplicateEmailError:
      'Este e-mail já está em uso. Tente entrar ou recuperar sua senha.',
    genericError: 'Não foi possível criar sua conta. Verifique os dados.',
  },
  login: {
    pageTitle: 'Entrar — Weather App',
    title: 'Entrar no Weather App',
    subtitle: 'Acesse seus locais favoritos, histórico e preferências.',
    emailLabel: 'E-mail',
    emailPlaceholder: 'voce@exemplo.com',
    passwordLabel: 'Senha',
    passwordPlaceholder: 'Sua senha',
    rememberMeLabel: 'Manter logado',
    rememberMeHint:
      'Ativado: sessão de 24h (vale para e-mail e Google). Desativado: expira em 15 min.',
    forgotPassword: 'Esqueci minha senha',
    submit: 'Entrar',
    submitting: 'Entrando...',
    orContinueWith: 'ou continue com',
    continueWithGoogle: 'Continuar com Google',
    noAccount: 'Ainda não tem conta?',
    createAccountLink: 'Criar conta',
    sessionExpiredNotice: 'Sua sessão expirou. Entre novamente para continuar.',
    invalidCredentialsError: 'E-mail ou senha inválidos.',
    oauthFailedError:
      'Não foi possível entrar com o Google. Tente novamente.',
    genericError: 'Não foi possível entrar. Tente novamente.',
  },
  forgotPassword: {
    title: 'Recuperar senha',
    subtitle:
      'Informe seu e-mail para receber um link de redefinição válido por 1 hora. Também funciona para contas criadas com o Google.',
    emailLabel: 'E-mail',
    emailPlaceholder: 'voce@exemplo.com',
    submit: 'Enviar link de recuperação',
    submitting: 'Enviando...',
    successTitle: 'Verifique seu e-mail',
    successDescription:
      'Se existir uma conta associada a este e-mail, enviamos um link de uso único para redefinir sua senha. O link expira em 1 hora.',
    backToLogin: 'Voltar para o login',
    genericError:
      'Não foi possível processar sua solicitação. Verifique o e-mail e tente novamente.',
  },
  resetPassword: {
    title: 'Definir nova senha',
    subtitle:
      'Escolha uma nova senha forte para acessar sua conta do Weather App.',
    passwordLabel: 'Nova senha',
    passwordPlaceholder: 'Crie uma nova senha forte',
    submit: 'Redefinir senha',
    submitting: 'Salvando...',
    successTitle: 'Senha atualizada com sucesso',
    successDescription:
      'Sua senha foi redefinida e sessões anteriores foram revogadas. Agora você já pode entrar com sua nova senha.',
    goToLogin: 'Ir para o login',
    missingTokenTitle: 'Link de redefinição inválido',
    missingTokenDescription:
      'Este link está incompleto ou ausente. Solicite um novo link de recuperação para continuar.',
    invalidOrExpiredError:
      'Este link de redefinição é inválido, já foi utilizado ou expirou (limite de 1 hora).',
    requestNewLink: 'Solicitar novo link',
    genericError:
      'Não foi possível redefinir sua senha. Tente novamente em instantes.',
    backToLogin: 'Voltar para o login',
  },
  dashboard: {
    checkingSession: 'Verificando sua sessão...',
    welcomeBack: 'Olá',
    signedInAs: 'Conectado como',
    logout: 'Sair',
    loggingOut: 'Saindo...',
    themeDark: 'Escuro',
    themeLight: 'Claro',
    temperatureUnitAria: 'Unidade de temperatura',
    languageAria: 'Idioma da interface',
    themeAria: 'Tema da interface',
    preferencesSaveError:
      'Não foi possível salvar sua preferência. Tente novamente.',
    skipToContent: 'Pular para o conteúdo principal',
    openMenu: 'Abrir preferências e perfil',
    closeMenu: 'Fechar menu',
  },
};

const en: AuthDictionary = {
  brand: 'Weather App',
  brandHomeAria: 'Weather App — home page',
  languageLabel: 'Language',
  skipToContent: 'Skip to main content',
  showPassword: 'Show password',
  hidePassword: 'Hide password',
  redirectingToGoogle: 'Redirecting to Google...',
  validation: {
    nameRequired: 'Please enter your name.',
    emailRequired: 'Please enter your email address.',
    emailInvalid: 'Please enter a valid email address.',
    passwordRequired: 'Please enter your password.',
    passwordRequirements: 'Password must meet all requirements below.',
  },
  passwordChecklist: {
    title: 'Password requirements',
    minLength: 'At least 8 characters',
    uppercase: 'At least 1 uppercase letter (A–Z)',
    number: 'At least 1 number (0–9)',
    specialChar: 'At least 1 special character (!@#$...)',
    strengthLabels: ['Very weak', 'Weak', 'Fair', 'Almost there', 'Strong'],
    metSr: 'Requirement met:',
    unmetSr: 'Requirement not met:',
  },
  register: {
    pageTitle: 'Create account — Weather App',
    title: 'Create your account',
    subtitle:
      'Start pinning your favorite locations and tracking 5-day forecasts.',
    nameLabel: 'Name',
    namePlaceholder: 'Alex Rivera',
    emailLabel: 'Email',
    emailPlaceholder: 'you@example.com',
    passwordLabel: 'Password',
    passwordPlaceholder: 'Create a strong password',
    submit: 'Create account & sign in',
    submitting: 'Creating account...',
    orContinueWith: 'or continue with',
    continueWithGoogle: 'Continue with Google',
    haveAccount: 'Already have an account?',
    signInLink: 'Sign in',
    duplicateEmailError:
      'This email is already in use. Sign in or reset your password instead.',
    genericError: 'Could not create your account. Please check your details.',
  },
  login: {
    pageTitle: 'Sign in — Weather App',
    title: 'Sign in to Weather App',
    subtitle: 'Access your favorite locations, search history, and preferences.',
    emailLabel: 'Email',
    emailPlaceholder: 'you@example.com',
    passwordLabel: 'Password',
    passwordPlaceholder: 'Your password',
    rememberMeLabel: 'Keep me signed in',
    rememberMeHint:
      'Checked: 24-hour session (applies to email and Google). Otherwise expires in 15 minutes.',
    forgotPassword: 'Forgot password?',
    submit: 'Sign in',
    submitting: 'Signing in...',
    orContinueWith: 'or continue with',
    continueWithGoogle: 'Continue with Google',
    noAccount: 'New to Weather App?',
    createAccountLink: 'Create account',
    sessionExpiredNotice: 'Your session expired. Sign in again to continue.',
    invalidCredentialsError: 'Invalid email or password.',
    oauthFailedError: 'Could not sign in with Google. Please try again.',
    genericError: 'Could not sign in. Please try again.',
  },
  forgotPassword: {
    title: 'Reset your password',
    subtitle:
      'Enter your email to receive a password reset link valid for 1 hour. Also works for Google-only accounts.',
    emailLabel: 'Email',
    emailPlaceholder: 'you@example.com',
    submit: 'Send reset link',
    submitting: 'Sending...',
    successTitle: 'Check your email',
    successDescription:
      'If an account exists for that email address, we have sent a single-use password reset link. The link expires in 1 hour.',
    backToLogin: 'Back to sign in',
    genericError:
      'Could not process your request. Please check your email and try again.',
  },
  resetPassword: {
    title: 'Set a new password',
    subtitle: 'Choose a new strong password for your Weather App account.',
    passwordLabel: 'New password',
    passwordPlaceholder: 'Create a strong new password',
    submit: 'Reset password',
    submitting: 'Saving...',
    successTitle: 'Password updated',
    successDescription:
      'Your password has been reset and previous sessions have been revoked. You can now sign in with your new password.',
    goToLogin: 'Sign in now',
    missingTokenTitle: 'Invalid reset link',
    missingTokenDescription:
      'This password reset link is missing a token or is malformed. Request a fresh link to continue.',
    invalidOrExpiredError:
      'This password reset link is invalid, has already been used, or has expired (1-hour limit).',
    requestNewLink: 'Request a new reset link',
    genericError: 'Could not reset your password. Please try again.',
    backToLogin: 'Back to sign in',
  },
  dashboard: {
    checkingSession: 'Checking your session...',
    welcomeBack: 'Welcome back',
    signedInAs: 'Signed in as',
    logout: 'Log out',
    loggingOut: 'Logging out...',
    themeDark: 'Dark',
    themeLight: 'Light',
    temperatureUnitAria: 'Temperature unit',
    languageAria: 'Interface language',
    themeAria: 'Color theme',
    preferencesSaveError: 'Could not save your preference. Please try again.',
    skipToContent: 'Skip to main content',
    openMenu: 'Open preferences and profile',
    closeMenu: 'Close menu',
  },
};

export function getAuthDictionary(locale: Locale): AuthDictionary {
  return locale === 'en' ? en : ptBR;
}
