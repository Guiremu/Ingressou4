import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({
            request,
          })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // IMPORTANTE: Não remover auth.getUser() — ele renova a sessão automaticamente
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Rotas protegidas — redirecionar para login se não autenticado
  const rotasProtegidas = ['/painel', '/meus-ingressos', '/checkout', '/transferir']
  const rotaAtual = request.nextUrl.pathname

  if (!user && rotasProtegidas.some(rota => rotaAtual.startsWith(rota))) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    url.searchParams.set('redirect', rotaAtual)
    return NextResponse.redirect(url)
  }

  // Se logado e tentando acessar login/cadastro, redirecionar para home
  if (user && (rotaAtual === '/login' || rotaAtual === '/cadastro')) {
    const url = request.nextUrl.clone()
    url.pathname = '/'
    return NextResponse.redirect(url)
  }

  return supabaseResponse
}
