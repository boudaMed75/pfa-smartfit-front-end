

// types.ts (can be separated later)
export interface AuthenticationResponseDTO {
  token: string;
  refreshToken: string;
  user: Sportif;
}

export interface RegisterRequestDTO {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  // Add other fields as needed
}

export interface LoginRequestDTO {
  email: string;
  password: string;
}

export interface ChangePasswordRequestDTO {
  currentPassword: string;
  newPassword: string;
}

export interface UpdateProfileRequestDTO {
  firstName?: string;
  lastName?: string;
  // Add other fields as needed
}

export interface RefreshTokenRequestDTO {
  refreshToken: string;
}

export interface Sportif {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  // Add other fields as needed
}

// authService.ts
const API_URL = 'http://localhost:8080/api/v1/auth'; // TODO: Move to config

/**
 * Service pour l'authentification et la gestion des utilisateurs
 */
export const authService = {
  /**
   * Créer un nouveau compte (Register)
   */
  register: async (request: RegisterRequestDTO): Promise<AuthenticationResponseDTO> => {
    const response = await fetch(`${API_URL}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });
    if (!response.ok) throw new Error('Registration failed');
    return response.json();
  },

  /**
   * Authentifier un utilisateur (Login)
   */
  login: async (request: LoginRequestDTO): Promise<AuthenticationResponseDTO> => {
    const response = await fetch(`${API_URL}/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });
    if (!response.ok) throw new Error('Login failed');
    return response.json();
  },

  /**
   * Changer le mot de passe
   */
  changePassword: async (userId: string, request: ChangePasswordRequestDTO, token: string): Promise<{ message: string }> => {
    const response = await fetch(`${API_URL}/change-password?userId=${userId}`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(request),
    });
    if (!response.ok) throw new Error('Password change failed');
    return response.json();
  },

  /**
   * Réinitialiser le mot de passe (Forgot password)
   */
  resetPassword: async (email: string): Promise<{ message: string }> => {
    const response = await fetch(`${API_URL}/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email }),
    });
    if (!response.ok) throw new Error('Password reset failed');
    return response.json();
  },

  /**
   * Mettre à jour le profil
   */
  updateProfile: async (userId: string, request: UpdateProfileRequestDTO, token: string): Promise<Sportif> => {
    const response = await fetch(`${API_URL}/profile/${userId}`, {
      method: 'PUT',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(request),
    });
    if (!response.ok) throw new Error('Profile update failed');
    return response.json();
  },

  /**
   * Rafraîchir le token
   */
  refreshToken: async (request: RefreshTokenRequestDTO): Promise<AuthenticationResponseDTO> => {
    const response = await fetch(`${API_URL}/refresh-token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });
    if (!response.ok) throw new Error('Token refresh failed');
    return response.json();
  },

  /**
   * Vérifier si un email existe
   */
  checkEmail: async (email: string): Promise<{ exists: boolean }> => {
    const response = await fetch(`${API_URL}/check-email?email=${email}`);
    if (!response.ok) throw new Error('Email check failed');
    return response.json();
  },

  /**
   * Obtenir le profil utilisateur
   */
  getUserProfile: async (userId: string, token: string): Promise<Sportif> => {
    const response = await fetch(`${API_URL}/profile/${userId}`, {
      headers: { 'Authorization': `Bearer ${token}` },
    });
    if (!response.ok) throw new Error('Failed to get user profile');
    return response.json();
  },

  /**
   * Supprimer le compte
   */
  deleteAccount: async (userId: string, password: string, token: string): Promise<{ message: string }> => {
    const response = await fetch(`${API_URL}/delete-account?userId=${userId}`, {
      method: 'DELETE',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ password }),
    });
    if (!response.ok) throw new Error('Account deletion failed');
    return response.json();
  },

  /**
   * Vérifier le mot de passe actuel
   */
  verifyPassword: async (userId: string, password: string, token: string): Promise<{ valid: boolean }> => {
    const response = await fetch(`${API_URL}/verify-password?userId=${userId}`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ password }),
    });
    if (!response.ok) throw new Error('Password verification failed');
    return response.json();
  },

  /**
   * Déconnecter l'utilisateur (Logout)
   */
  logout: async (userId: string, token: string): Promise<{ message: string }> => {
    const response = await fetch(`${API_URL}/logout?userId=${userId}`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
    });
    if (!response.ok) throw new Error('Logout failed');
    return response.json();
  },
};
