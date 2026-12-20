import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from 'react-router'
import axios from 'axios'
import { Eye, EyeOff } from 'lucide-react'
import { Logo } from '../../components/ui/Logo'
import { Tomas } from '../../components/ui/Tomas'
import { useAuthStore } from '../../store/auth.store'
import * as authService from '../../services/auth.service'
import { loginSchema, type LoginFormValues } from './login.schema'

export function LoginPage() {
  const navigate = useNavigate()
  const setSession = useAuthStore((state) => state.setSession)
  const [serverError, setServerError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) })

  async function onSubmit(values: LoginFormValues) {
    setServerError(null)
    try {
      const { user, accessToken } = await authService.login(values.email, values.password)
      setSession(user, accessToken)
      navigate('/', { replace: true })
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.data?.error?.message) {
        setServerError(error.response.data.error.message)
      } else {
        setServerError('No se pudo iniciar sesión')
      }
    }
  }

  return (
    <main className="grid min-h-screen bg-gaci-background lg:grid-cols-[minmax(420px,0.92fr)_minmax(460px,1.08fr)]">
      <section className="relative flex min-h-screen flex-col px-6 py-7 sm:px-10 lg:px-14 xl:px-20">
        <div className="inline-flex w-fit items-center">
          <Logo variant="black" className="h-12 w-auto" />
        </div>

        <div className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-[420px]">
            <div className="mb-8">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-brand-green-action">
                Cotizaciones de importación
              </p>
              <h1 className="text-3xl font-semibold tracking-tight text-brand-black sm:text-[2.1rem]">Bienvenido a GACI</h1>
              <p className="mt-3 max-w-sm text-sm leading-6 text-gaci-muted sm:text-base">
                Inicia sesión para preparar y revisar tus cotizaciones de importación.
              </p>
            </div>

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="rounded-[24px] border border-white bg-gaci-surface p-5 shadow-[0_22px_60px_-34px_rgba(29,29,29,0.32)] ring-1 ring-brand-black/[0.04] sm:p-8"
              noValidate
            >
              <div className="mb-6">
                <h2 className="text-lg font-semibold text-brand-black">Iniciar sesión</h2>
                <p className="mt-1 text-sm text-gaci-muted">Ingresa tus credenciales corporativas.</p>
              </div>

              <div className="flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <label htmlFor="email" className="text-sm font-medium text-brand-black">Correo electrónico</label>
                  <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'email-error' : undefined}
                    className={`h-12 w-full rounded-xl border bg-gaci-background px-4 text-sm text-brand-black outline-none transition placeholder:text-gaci-muted/70 focus:bg-white focus:ring-2 focus:ring-brand-green/70 ${errors.email ? 'border-gaci-danger focus:border-gaci-danger' : 'border-transparent focus:border-brand-green-action'}`}
                    {...register('email')}
                  />
                  {errors.email && <p id="email-error" className="text-xs text-gaci-danger" role="alert">{errors.email.message}</p>}
                </div>

                <div className="flex flex-col gap-2">
                  <label htmlFor="password" className="text-sm font-medium text-brand-black">Contraseña</label>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      aria-invalid={Boolean(errors.password)}
                      aria-describedby={errors.password ? 'password-error' : undefined}
                      className={`h-12 w-full rounded-xl border bg-gaci-background px-4 pr-12 text-sm text-brand-black outline-none transition focus:bg-white focus:ring-2 focus:ring-brand-green/70 ${errors.password ? 'border-gaci-danger focus:border-gaci-danger' : 'border-transparent focus:border-brand-green-action'}`}
                      {...register('password')}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((visible) => !visible)}
                      className="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center rounded-r-xl text-gaci-muted transition hover:text-brand-black focus-visible:outline-offset-[-3px]"
                      aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                      aria-pressed={showPassword}
                    >
                      {showPassword ? <EyeOff size={18} strokeWidth={1.8} aria-hidden="true" /> : <Eye size={18} strokeWidth={1.8} aria-hidden="true" />}
                    </button>
                  </div>
                  {errors.password && <p id="password-error" className="text-xs text-gaci-danger" role="alert">{errors.password.message}</p>}
                </div>

                {serverError && (
                  <div role="alert" className="rounded-xl border border-gaci-danger/25 bg-gaci-danger/5 px-4 py-3 text-sm text-gaci-danger">
                    {serverError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="mt-1 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-black px-4 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-brand-black/90 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green-action disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                >
                  {isSubmitting ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />
                      Ingresando…
                    </>
                  ) : 'Ingresar'}
                </button>
              </div>
            </form>

            <p className="mt-6 text-center text-xs leading-5 text-gaci-muted">
              ¿Necesitas acceso? Contacta al administrador de tu cuenta TECNASA.
            </p>
          </div>
        </div>

        <footer className="flex items-center justify-between gap-4 border-t border-gaci-border/80 pt-4 text-xs text-gaci-muted">
          <span>TECNASA · GACI</span>
          <span>Gestión de cotizaciones de importación</span>
        </footer>
      </section>

      <aside className="relative hidden min-h-screen overflow-hidden bg-brand-green px-10 py-12 lg:flex lg:flex-col lg:items-center lg:justify-between xl:px-16">
        <div className="absolute -right-24 -top-28 h-96 w-96 rounded-full border border-brand-black/5" aria-hidden="true" />
        <div className="absolute -bottom-40 -left-24 h-[30rem] w-[30rem] rounded-full border border-brand-black/5" aria-hidden="true" />

        <div className="relative z-10 flex w-full items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-black/70">GACI</span>
          <span className="rounded-full border border-brand-black/15 px-3 py-1.5 text-xs font-medium text-brand-black/70">Acceso de equipo</span>
        </div>

        <div className="relative z-10 flex flex-1 flex-col items-center justify-center text-center">
          <div className="mb-5 max-w-md">
            <p className="text-sm font-semibold text-brand-green-action">Una mejor vista de cada operación</p>
            <h2 className="mt-3 text-3xl font-semibold leading-tight tracking-tight text-brand-black xl:text-4xl">
              Cotiza con claridad. Decide con confianza.
            </h2>
            <p className="mx-auto mt-4 max-w-sm text-sm leading-6 text-brand-black/70">
              Reúne productos, modalidades y costos estimados en un solo lugar.
            </p>
          </div>
          <Tomas size="hero" className="relative z-10 drop-shadow-[0_18px_24px_rgba(29,29,29,0.12)]" />
        </div>

        <p className="relative z-10 text-xs text-brand-black/60">Herramientas internas para el equipo comercial</p>
      </aside>
    </main>
  )
}
