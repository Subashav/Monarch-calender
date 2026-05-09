import Credentials from 'next-auth/providers/credentials';

// This is a stub configuration. Full implementation would be in the API route.
export const authConfig = {
  providers: [
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials: any) {
        // TODO: Add proper authentication logic here
        // For now, accept any credentials for demo purposes
        if (credentials?.email && credentials?.password) {
          return {
            id: 'user-1',
            email: credentials.email as string,
            name: 'Demo User',
            role: 'USER',
          };
        }
        return null;
      },
    }),
  ],
  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
  },
};
