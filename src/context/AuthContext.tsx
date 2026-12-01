import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';
import { api } from '../services/api';

interface AuthContextType {
  // Student / Club Admin Auth
  currentUser: User | null;
  isAuthChecking: boolean;
  setCurrentUser: React.Dispatch<React.SetStateAction<User | null>>;
  refreshUserProfile: () => Promise<void>;
  loginUser: (email: string, password?: string) => Promise<{ success: boolean; user?: User; message?: string }>;
  registerUser: (data: Omit<User, 'id'>) => Promise<{ success: boolean; user?: User; message?: string }>;
  logoutUser: () => void;

  // Super Admin Auth
  superAdmin: User | null;
  loginSuperAdmin: (email: string, pass: string) => Promise<{ success: boolean; message?: string }>;
  logoutSuperAdmin: () => void;
}

// Known seed users from backend PostgreSQL to provide immediate, reliable role matching
const DEFAULT_USERS: User[] = [
  {
    id: 'user-001',
    name: 'Abir Hossain',
    email: 'abir@gmail.com',
    role: 'ADMIN',
    clubId: 'club-001',
    department: 'Computer Science & Engineering',
    studentId: '2021001',
    phone: '01711111111'
  },
  {
    id: 'user-002',
    name: 'Sumi Akter',
    email: 'sumi@gmail.com',
    role: 'ADMIN',
    clubId: 'club-002',
    department: 'Electrical & Electronic Engineering',
    studentId: '2021002',
    phone: '01722222222'
  },
  {
    id: 'user-003',
    name: 'Rafi Islam',
    email: 'rafi@gmail.com',
    role: 'ADMIN',
    clubId: 'club-003',
    department: 'Business Administration',
    studentId: '2021003',
    phone: '01733333333'
  },
  {
    id: 'user-004',
    name: 'Tanvir Ahmed',
    email: 'tanvir@gmail.com',
    role: 'ADMIN',
    clubId: 'club-004',
    department: 'Mechanical Engineering',
    studentId: '2021004',
    phone: '01744444444'
  },
  {
    id: 'user-005',
    name: 'Nusrat Jahan',
    email: 'nusrat@gmail.com',
    role: 'STUDENT',
    department: 'English',
    studentId: '2021005',
    phone: '01755555555'
  },
  {
    id: 'user-006',
    name: 'Mehedi Hasan',
    email: 'mehedi@gmail.com',
    role: 'STUDENT',
    department: 'Civil Engineering',
    studentId: '2021006',
    phone: '01766666666'
  }
];

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // 1. Current Student or Club Admin user
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      const saved = sessionStorage.getItem('eventflow_current_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [isAuthChecking, setIsAuthChecking] = useState<boolean>(() => {
    try {
      return !sessionStorage.getItem('eventflow_current_user');
    } catch {
      return false;
    }
  });

  // 2. Super Admin user (persisted in localStorage)
  const [superAdmin, setSuperAdmin] = useState<User | null>(() => {
    try {
      const saved = localStorage.getItem('eventflow_super_admin');
      if (!saved) return null;
      const parsed = JSON.parse(saved) as User;
      if (parsed?.email === 'super.admin@eventflow.edu' && parsed?.role === 'SUPER_ADMIN') {
        return parsed;
      }
      localStorage.removeItem('eventflow_super_admin');
      return null;
    } catch {
      return null;
    }
  });

  // Local registry of users to support newly registered students or assigned admins
  const [registeredUsers, setRegisteredUsers] = useState<User[]>(() => {
    try {
      const saved = localStorage.getItem('eventflow_all_users');
      return saved ? JSON.parse(saved) : DEFAULT_USERS;
    } catch {
      return DEFAULT_USERS;
    }
  });

  useEffect(() => {
    localStorage.setItem('eventflow_all_users', JSON.stringify(registeredUsers));
  }, [registeredUsers]);

  // Attempt to restore authenticated session from backend on page refresh
  useEffect(() => {
    if (!currentUser) {
      api.authGetMe()
        .then((sessionUser) => {
          if (sessionUser && sessionUser.id) {
            setCurrentUser(sessionUser);
            sessionStorage.setItem('eventflow_current_user', JSON.stringify(sessionUser));
          }
        })
        .catch(() => {
          // not logged in
        })
        .finally(() => {
          setIsAuthChecking(false);
        });
    } else {
      setIsAuthChecking(false);
    }
  }, []);

  const refreshUserProfile = async () => {
    if (!currentUser) return;
    try {
      const fresh = await api.getStudentProfile({
        userId: currentUser.id,
        email: currentUser.email,
      });
      if (fresh) {
        setCurrentUser(fresh);
        sessionStorage.setItem('eventflow_current_user', JSON.stringify(fresh));
      }
    } catch (err) {
      console.warn('Could not refresh user profile:', err);
    }
  };

  // Login for Students & Club Admins (Route: /)
  const loginUser = async (email: string, password?: string): Promise<{ success: boolean; user?: User; message?: string }> => {
    const cleanEmail = email.trim().toLowerCase();

    // 1. Primary: Authenticate with backend /auth/login (Passport Local Strategy)
    try {
      const authRes = await api.authLogin(cleanEmail, password);
      if (authRes.success && authRes.user) {
        let userToStore = authRes.user;

        // Check if user is an appointed admin of any club from backend
        try {
          const allClubs = await api.getAllClubs();
          const clubMatch = allClubs.find((c) => c.admin && c.admin.toLowerCase() === cleanEmail);
          if (clubMatch) {
            userToStore = {
              ...userToStore,
              role: 'ADMIN',
              clubId: clubMatch.id,
            };
          }
        } catch {
          // ignore network errors
        }

        setCurrentUser(userToStore);
        sessionStorage.setItem('eventflow_current_user', JSON.stringify(userToStore));
        return { success: true, user: userToStore };
      }
    } catch (authErr: any) {
      // If server returned an explicit error (e.g. 401 Invalid credentials), return it directly
      if (authErr?.message && !authErr.message.includes('Failed to fetch') && !authErr.message.includes('NetworkError')) {
        return { success: false, message: authErr.message };
      }
    }

    // 2. Check if user is an appointed admin of any club from backend
    let assignedClubId: string | undefined = undefined;
    try {
      const allClubs = await api.getAllClubs();
      const clubMatch = allClubs.find((c) => c.admin && c.admin.toLowerCase() === cleanEmail);
      if (clubMatch) {
        assignedClubId = clubMatch.id;
      }
    } catch {
      // ignore network errors
    }

    // 3. Fallback to direct DB student profile lookup
    try {
      const dbUser = await api.getStudentProfile({ email: cleanEmail });
      if (dbUser) {
        const userToStore: User = {
          ...dbUser,
          role: assignedClubId ? 'ADMIN' : dbUser.role,
          clubId: assignedClubId || dbUser.clubId,
        };
        setCurrentUser(userToStore);
        sessionStorage.setItem('eventflow_current_user', JSON.stringify(userToStore));
        return { success: true, user: userToStore };
      }
    } catch {
      // User not in DB
    }

    const matched = registeredUsers.find((u) => u.email.toLowerCase() === cleanEmail);

    if (matched) {
      const updatedUser: User = {
        ...matched,
        role: assignedClubId ? 'ADMIN' : matched.role,
        clubId: assignedClubId || matched.clubId,
      };
      setCurrentUser(updatedUser);
      sessionStorage.setItem('eventflow_current_user', JSON.stringify(updatedUser));
      return { success: true, user: updatedUser };
    }

    return { success: false, message: 'Invalid email or password' };
  };

  // Register Student (Route: /)
  const registerUser = async (data: Omit<User, 'id'>): Promise<{ success: boolean; user?: User; message?: string }> => {
    const cleanEmail = data.email.trim().toLowerCase();
    const existing = registeredUsers.find((u) => u.email.toLowerCase() === cleanEmail);
    if (existing) {
      return { success: false, message: 'User with this email already exists. Please log in.' };
    }

    const newUser: User = {
      ...data,
      id: 'usr-' + Date.now(),
      email: cleanEmail,
      role: 'STUDENT',
    };

    setRegisteredUsers((prev) => [newUser, ...prev]);
    setCurrentUser(newUser);
    sessionStorage.setItem('eventflow_current_user', JSON.stringify(newUser));
    return { success: true, user: newUser };
  };

  const logoutUser = async () => {
    try {
      await api.authLogout();
    } catch {
      // ignore
    }
    setCurrentUser(null);
    sessionStorage.removeItem('eventflow_current_user');
  };

  // Super Admin Login (Route: /super-admin) - Strictly validated static frontend auth
  const loginSuperAdmin = async (email: string, pass: string): Promise<{ success: boolean; message?: string }> => {
    const cleanEmail = email.trim().toLowerCase();
    if (cleanEmail === 'super.admin@eventflow.edu' && pass === 'super.admin') {
      const admin: User = {
        id: 'super-admin-01',
        name: 'Registrar Officer',
        email: 'super.admin@eventflow.edu',
        role: 'SUPER_ADMIN',
        department: 'Office of Registrar'
      };
      setSuperAdmin(admin);
      localStorage.setItem('eventflow_super_admin', JSON.stringify(admin));
      return { success: true };
    }
    return { success: false, message: 'Invalid Super Admin username or password.' };
  };

  const logoutSuperAdmin = () => {
    setSuperAdmin(null);
    localStorage.removeItem('eventflow_super_admin');
    sessionStorage.removeItem('eventflow_super_admin');
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthChecking,
        setCurrentUser,
        refreshUserProfile,
        loginUser,
        registerUser,
        logoutUser,
        superAdmin,
        loginSuperAdmin,
        logoutSuperAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
