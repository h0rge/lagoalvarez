import { defineStore } from 'pinia';

export const useAuthStore = defineStore('auth', {
    state: () => ({
        dniusu: null,
        mailusu: null,
        token: null
    }),
    actions: {
        setAuthData(dniusu, mailusu, token) {
            this.dniusu = dniusu;
            this.mailusu = mailusu;
            this.token = token
        },
        logout() {
            this.dniusu = null;
            this.mailusu = null;
            this.token = null;
        }
    }
});