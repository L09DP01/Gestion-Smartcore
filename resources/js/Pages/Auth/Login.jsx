import { Head, useForm } from '@inertiajs/react';
import route from '../../route';

export default function Login() {
    const form = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();
        form.post(route('login.post'));
    };

    return (
        <>
            <Head title="Connexion" />
            <div className="min-h-screen bg-slate-900 flex items-center justify-center px-4">
                <div className="w-full max-w-md">
                    <div className="bg-white rounded-2xl shadow-xl p-8">
                        <div className="text-center mb-8">
                            <img src="/images/smartcore-logo.png" alt="Smartcore Express" className="h-14 mx-auto mb-4 w-auto object-contain" />
                            <p className="text-slate-500">Connectez-vous pour continuer</p>
                        </div>

                        <form onSubmit={submit} className="space-y-5">
                            {form.errors?.email && (
                                <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm">
                                    {form.errors?.email}
                                </div>
                            )}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Email</label>
                                <input
                                    type="email"
                                    value={form.data.email}
                                    onChange={e => form.setData('email', e.target.value)}
                                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                                    placeholder="admin@smartcore.com"
                                    autoComplete="email"
                                    autoFocus
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Mot de passe</label>
                                <input
                                    type="password"
                                    value={form.data.password}
                                    onChange={e => form.setData('password', e.target.value)}
                                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500"
                                    placeholder="••••••••"
                                    autoComplete="current-password"
                                />
                            </div>
                            <div className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    id="remember"
                                    checked={form.data.remember}
                                    onChange={e => form.setData('remember', e.target.checked)}
                                    className="w-4 h-4 rounded border-slate-300 text-cyan-600 focus:ring-cyan-500"
                                />
                                <label htmlFor="remember" className="text-sm text-slate-600">Se souvenir de moi</label>
                            </div>
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="w-full py-3 px-4 bg-cyan-600 hover:bg-cyan-500 text-white font-medium rounded-lg transition disabled:opacity-50"
                            >
                                {form.processing ? 'Connexion...' : 'Se connecter'}
                            </button>
                        </form>
                    </div>
                    <p className="text-center text-slate-400 text-sm mt-6">
                        © Smartcore Gestion
                    </p>
                </div>
            </div>
        </>
    );
}
