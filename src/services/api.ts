import {
  Club,
  BackendEvent,
  User,
  StudentSignupPayload,
  UserWithDetails,
  StudentProfileUpdatePayload,
  StudentPreference,
  EventRegistrationResult,
  VerifyPaymentResult,
  AttendanceResult,
  StudentRegistrationRecord,
  SuperAdminAnalyticsData,
  ClubMembershipRecord,
  EventRegistrantRecord
} from '../types';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

class ApiService {
  private base = API_BASE;

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = endpoint.startsWith('http') ? endpoint : `${this.base}${endpoint}`;
    
    const headers: HeadersInit = {
      ...(options.headers || {}),
    };

    if (!(options.body instanceof FormData) && !headers['Content-Type' as keyof HeadersInit]) {
      headers['Content-Type' as keyof HeadersInit] = 'application/json';
    }

    const response = await fetch(url, {
      credentials: 'include',
      ...options,
      headers,
    });

    if (!response.ok) {
      let errorMessage = `API Error: ${response.status} ${response.statusText}`;
      try {
        const errorJson = await response.json();
        if (errorJson.message) {
          errorMessage = errorJson.message;
        }
      } catch {
        // fallback
      }
      throw new Error(errorMessage);
    }

    const json = await response.json();
    if (json && json.success === false) {
      throw new Error(json.message || 'Operation failed');
    }
    return json.data !== undefined ? json.data : json;
  }

  // ================= AUTHENTICATION APIs =================
  async authLogin(email: string, password?: string): Promise<{ success: boolean; user: User; message?: string }> {
    const res = await this.request<any>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    const user = (res && res.id ? res : res?.user || res?.data) as User;
    return {
      success: true,
      user,
      message: res?.message || 'Logged in successfully',
    };
  }

  async authLogout(): Promise<{ success: boolean; message?: string }> {
    return this.request<{ success: boolean; message?: string }>('/auth/logout', {
      method: 'POST',
    });
  }

  async authGetMe(): Promise<User> {
    const res = await this.request<any>('/auth/me');
    return (res && res.id ? res : res?.user || res?.data) as User;
  }

  // ================= CLUBS APIs =================
  async getAllClubs(): Promise<Club[]> {
    return this.request<Club[]>('/clubs/all-clubs');
  }

  async getSingleClub(clubId: string): Promise<Club> {
    const data = await this.request<Club | Club[]>(`/clubs/single-club?clubId=${encodeURIComponent(clubId)}`);
    return Array.isArray(data) ? data[0] : data;
  }

  async searchClubs(clubName: string): Promise<Club[]> {
    return this.request<Club[]>('/clubs/search-club', {
      method: 'POST',
      body: JSON.stringify({ clubName }),
    });
  }

  async createClub(formData: FormData): Promise<Club> {
    return this.request<Club>('/clubs/create-club', {
      method: 'POST',
      body: formData,
    });
  }

  async updateClub(
    clubId: string,
    data: { name?: string; description?: string; admin?: string } | FormData
  ): Promise<Club> {
    return this.request<Club>(`/clubs/update-club?clubId=${encodeURIComponent(clubId)}`, {
      method: 'PUT',
      body: data instanceof FormData ? data : JSON.stringify(data),
    });
  }

  async deleteClub(clubId: string): Promise<Club> {
    return this.request<Club>(`/clubs/delete-club?clubId=${encodeURIComponent(clubId)}`, {
      method: 'DELETE',
    });
  }

  // ================= EVENTS APIs =================
  async getAllEvents(): Promise<BackendEvent[]> {
    return this.request<BackendEvent[]>('/events/all-events');
  }

  async getSingleEvent(eventId: string): Promise<BackendEvent> {
    const data = await this.request<BackendEvent | BackendEvent[]>(`/events/single-event?eventId=${encodeURIComponent(eventId)}`);
    return Array.isArray(data) ? data[0] : data;
  }

  async searchEvents(eventName: string): Promise<BackendEvent[]> {
    return this.request<BackendEvent[]>('/events/search-event', {
      method: 'POST',
      body: JSON.stringify({ eventName }),
    });
  }

  async getDraftEvents(): Promise<BackendEvent[]> {
    return this.request<BackendEvent[]>('/events/draft-events');
  }

  async getPublishedEvents(): Promise<BackendEvent[]> {
    return this.request<BackendEvent[]>('/events/published-events');
  }

  async getCancelledEvents(): Promise<BackendEvent[]> {
    return this.request<BackendEvent[]>('/events/cancelled-events');
  }

  async getCompletedEvents(): Promise<BackendEvent[]> {
    return this.request<BackendEvent[]>('/events/completed-events');
  }

  async createEvent(formData: FormData): Promise<BackendEvent> {
    return this.request<BackendEvent>('/events/create-event', {
      method: 'POST',
      body: formData,
    });
  }

  async updateEvent(eventId: string, data: Partial<BackendEvent>): Promise<BackendEvent> {
    return this.request<BackendEvent>(`/events/update-event?eventId=${encodeURIComponent(eventId)}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async deleteEvent(eventId: string): Promise<BackendEvent> {
    return this.request<BackendEvent>(`/events/delete-event?eventId=${encodeURIComponent(eventId)}`, {
      method: 'DELETE',
    });
  }

  // ================= STUDENT & ADMIN USER APIs =================
  async studentSignup(payload: StudentSignupPayload): Promise<{ newUser: User; newStudentPreference: unknown }> {
    return this.request<{ newUser: User; newStudentPreference: unknown }>('/students/signup', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async getAllStudents(): Promise<UserWithDetails[]> {
    return this.request<UserWithDetails[]>('/clubs/all-students');
  }

  async getAllAdmins(): Promise<UserWithDetails[]> {
    return this.request<UserWithDetails[]>('/clubs/all-admins');
  }

  async deleteUser(userId: string): Promise<User> {
    return this.request<User>(`/clubs/delete-user?userId=${encodeURIComponent(userId)}`, {
      method: 'DELETE',
    });
  }

  async getStudentProfile(query: { userId?: string; email?: string }): Promise<UserWithDetails> {
    const params = new URLSearchParams();
    if (query.userId) params.append('userId', query.userId);
    if (query.email) params.append('email', query.email);
    return this.request<UserWithDetails>(`/students/profile?${params.toString()}`);
  }

  async updateStudentProfile(
    userId: string,
    payload: StudentProfileUpdatePayload
  ): Promise<{ user: User; preference: StudentPreference }> {
    return this.request<{ user: User; preference: StudentPreference }>(
      `/students/update-profile?userId=${encodeURIComponent(userId)}`,
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      }
    );
  }

  // ================= EVENT REGISTRATION & PAYMENT APIs =================
  async eventRegister(eventId: string, userId?: string): Promise<EventRegistrationResult> {
    return this.request<EventRegistrationResult>(`/events/event-register?eventId=${encodeURIComponent(eventId)}`, {
      method: 'POST',
      body: JSON.stringify({ eventId, userId }),
    });
  }

  async verifyPayment(paymentId: string, transactionId?: string): Promise<VerifyPaymentResult> {
    return this.request<VerifyPaymentResult>('/events/verify-payment', {
      method: 'POST',
      body: JSON.stringify({ paymentId, transactionId }),
    });
  }

  // ================= ATTENDANCE APIs =================
  async markAttendance(ticketId: string, eventId?: string): Promise<AttendanceResult> {
    return this.request<AttendanceResult>('/attendance/mark', {
      method: 'POST',
      body: JSON.stringify({ ticketId, eventId }),
    });
  }

  async verifyTicket(ticketId: string): Promise<any> {
    return this.request<any>(`/attendance/verify-ticket?ticketId=${encodeURIComponent(ticketId)}`);
  }

  async getEventAttendance(eventId: string): Promise<any[]> {
    return this.request<any[]>(`/attendance/event-attendance?eventId=${encodeURIComponent(eventId)}`);
  }

  async getMyRegistrations(userId?: string): Promise<StudentRegistrationRecord[]> {
    const query = userId ? `?userId=${encodeURIComponent(userId)}` : '';
    return this.request<StudentRegistrationRecord[]>(`/students/my-registrations${query}`);
  }

  async getEventRegistrations(eventId: string, adminUserId?: string): Promise<EventRegistrantRecord[]> {
    const params = new URLSearchParams({ eventId });
    if (adminUserId) params.append('adminUserId', adminUserId);
    return this.request<EventRegistrantRecord[]>(`/events/event-registrations?${params.toString()}`);
  }

  async getSuperAdminAnalytics(): Promise<SuperAdminAnalyticsData> {
    return this.request<SuperAdminAnalyticsData>('/clubs/analytics');
  }

  // ================= CLUB MEMBERSHIP APIs =================
  async joinClub(clubId: string, userId?: string): Promise<ClubMembershipRecord> {
    return this.request<ClubMembershipRecord>('/students/join-club', {
      method: 'POST',
      body: JSON.stringify({ clubId, userId }),
    });
  }

  async removeClubMember(
    clubId: string,
    memberUserId: string,
    adminUserId?: string
  ): Promise<{ success: boolean; message?: string }> {
    const params = new URLSearchParams({ clubId, memberUserId });
    if (adminUserId) params.append('adminUserId', adminUserId);
    return this.request<{ success: boolean; message?: string }>(`/clubs/remove-member?${params.toString()}`, {
      method: 'DELETE',
    });
  }

  async getMyClubs(userId?: string): Promise<ClubMembershipRecord[]> {
    const query = userId ? `?userId=${encodeURIComponent(userId)}` : '';
    return this.request<ClubMembershipRecord[]>(`/students/my-clubs${query}`);
  }

  async getClubMembers(clubId: string): Promise<ClubMembershipRecord[]> {
    return this.request<ClubMembershipRecord[]>(`/clubs/members?clubId=${encodeURIComponent(clubId)}`);
  }

  async sendAdminEmail(payload: {
    recipientEmail: string;
    subject: string;
    body: string;
    clubName?: string;
    adminName?: string;
  }): Promise<{ success?: boolean; message?: string }> {
    return this.request<{ success?: boolean; message?: string }>('/clubs/send-admin-email', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }
}

export const api = new ApiService();
