// Helper route() pour remplacer Ziggy - URLs directes
export default function route(name, params = {}) {
  const p = typeof params === 'object' && !Array.isArray(params) ? params : { id: params };
  const routes = {
    login: '/login',
    'login.post': '/login',
    'logout': '/logout',
    dashboard: '/dashboard',
    'zelle.index': '/zelle',
    'zelle.store': '/zelle',
    'zelle.update': (id) => `/zelle/${id}`,
    'zelle.destroy': (id) => `/zelle/${id}`,
    'zelle.export': '/zelle/export',
    'colis.index': '/colis',
    'colis.store': '/colis',
    'colis.update': (id) => `/colis/${id}`,
    'colis.destroy': (id) => `/colis/${id}`,
    'colis.batch.create': '/colis/batch',
    'colis.export': '/colis/export',
    'debts.index': '/debts',
    'debts.store': '/debts',
    'debts.update': (id) => `/debts/${id}`,
    'debts.destroy': (id) => `/debts/${id}`,
    'debts.pay': (id) => `/debts/${id}/pay`,
    'debts.export': '/debts/export',
    'credits.index': '/credits',
    'credits.store': '/credits',
    'credits.update': (id) => `/credits/${id}`,
    'credits.destroy': (id) => `/credits/${id}`,
    'credits.pay': (id) => `/credits/${id}/pay`,
    'credits.apply': (id) => `/credits/${id}/apply`,
    'credits.export': '/credits/export',
    'orders.index': '/orders',
    'orders.store': '/orders',
    'orders.update': (id) => `/orders/${id}`,
    'orders.destroy': (id) => `/orders/${id}`,
    'orders.export': '/orders/export',
  };
  let path = routes[name];
  if (typeof path === 'function') path = path(p.id ?? p);
  else if (path && Object.keys(p).length > 0) {
    const clean = Object.fromEntries(Object.entries(p).filter(([, v]) => v != null && v !== ''));
    const qs = new URLSearchParams(clean).toString();
    path = qs ? `${path}?${qs}` : path;
  }
  return path || '/';
}
