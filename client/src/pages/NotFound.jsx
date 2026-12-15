import { Link } from 'react-router-dom';
import useDocumentTitle from '../hooks/useDocumentTitle';

export default function NotFound() {
  useDocumentTitle('Page not found');
  return (
    <section className="container-x flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="font-display text-7xl font-extrabold text-brand-500">404</p>
      <h1 className="mt-4 text-3xl font-bold">Looks like you took a wrong turn</h1>
      <p className="mt-2 max-w-md text-slate-600">The page you are looking for does not exist or has been moved.</p>
      <div className="mt-8 flex gap-3">
        <Link to="/" className="btn-primary">Go Home</Link>
        <Link to="/vehicles" className="btn-outline">Browse Vehicles</Link>
      </div>
    </section>
  );
}
