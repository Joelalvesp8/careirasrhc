
import { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import { prisma } from "./db";
import bcryptjs from "bcryptjs";

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: "jwt",
    maxAge: 30 * 60, // 30 minutos de inatividade
    updateAge: 5 * 60, // Atualiza a sessão a cada 5 minutos de uso
  },
  cookies: {
    sessionToken: {
      name: `next-auth.session-token`,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
        // Removido maxAge: 0 para manter a sessão ativa
      },
    },
  },
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Senha", type: "password" }
      },
      async authorize(credentials) {
        console.log('🔐 [AUTH] Tentativa de login:', credentials?.email);
        
        if (!credentials?.email || !credentials?.password) {
          console.log('❌ [AUTH] Credenciais incompletas');
          return null;
        }

        console.log('🔍 [AUTH] Buscando usuário no banco...');
        const user = await prisma.user.findUnique({
          where: {
            email: credentials.email
          }
        });

        if (!user) {
          console.log('❌ [AUTH] Usuário não encontrado:', credentials.email);
          return null;
        }

        console.log('✅ [AUTH] Usuário encontrado:', user.email);
        console.log('🔑 [AUTH] Hash da senha no DB:', user.password?.substring(0, 20) + '...');
        console.log('🔑 [AUTH] Senha digitada:', credentials.password);

        const isPasswordValid = await bcryptjs.compare(
          credentials.password,
          user.password || ""
        );

        console.log('🔐 [AUTH] Senha válida?', isPasswordValid);

        if (!isPasswordValid) {
          console.log('❌ [AUTH] Senha incorreta!');
          return null;
        }

        console.log('✅ [AUTH] Login bem-sucedido!');
        return {
          id: user.id,
          email: user.email,
          name: user.name,
        };
      }
    })
  ],
  callbacks: {
    jwt: ({ token, user }) => {
      console.log('🔐 [JWT Callback] User:', user?.email);
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.name = user.name;
      }
      console.log('🔐 [JWT Callback] Token criado:', { id: token.id, email: token.email });
      return token;
    },
    session: ({ session, token }) => {
      console.log('🔐 [Session Callback] Token:', { id: token.id, email: token.email });
      if (token && session.user) {
        session.user.id = token.id as string;
        session.user.email = token.email as string;
        session.user.name = token.name as string;
      }
      console.log('🔐 [Session Callback] Session criada:', { userId: session.user?.id, userEmail: session.user?.email });
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
};
