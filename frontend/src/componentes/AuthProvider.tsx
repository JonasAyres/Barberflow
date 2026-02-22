"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import axios from "axios";

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [autorizado, setAutorizado] = useState(false);

  useEffect(() => {
    // 1. Configurar Interceptor Global de Erros (Expiração de Token)
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem("barberflow_token");
          router.push("/login");
        }
        return Promise.reject(error);
      }
    );

    // 2. Verificar o Estado Local do Token
    const isLoginPage = pathname === "/login";
    const token = localStorage.getItem("barberflow_token");

    if (!token && !isLoginPage) {
      // Usuário quer acessar área restrita mas não tem token
      setAutorizado(false);
      router.push("/login");
    } else if (token) {
      // Se tem token, injeta no Axios e autoriza
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      setAutorizado(true);
      // Se tiver token e tentar acessar o login, manda pra home
      if (isLoginPage) {
        router.push("/");
      }
    } else {
      // É a página de login sem token (Acesso Livre)
      setAutorizado(true);
    }

    return () => {
      // Limpar interceptor ao desmontar
      axios.interceptors.response.eject(interceptor);
    };
  }, [pathname, router]);

  // Se não estiver autorizado ainda, exibe tela preta ou loader invisível
  if (!autorizado) {
    return <div className="min-h-screen bg-slate-950" />;
  }

  return <>{children}</>;
}
