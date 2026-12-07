import { Link } from 'react-router-dom';
import { PageMeta } from '../components/common/PageMeta';

export function NotFoundPage() {
  return (
    <>
      <PageMeta
        title="Page Not Found | Prith Infotech"
        description="The requested page could not be found on Prith Infotech."
      />

      <section className="bg-[#F4F8FF] py-20 sm:py-28">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 text-center">
          <p className="text-sm font-semibold text-[#087BFF] tabular-nums">404</p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#061A3A]">
            Page Not Found
          </h1>
          <p className="mt-3 text-base text-slate-600">
            The page you are looking for does not exist or has been moved.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-lg px-5 py-2.5 text-sm font-semibold text-white btn-red-gradient"
            >
              Back to Home
            </Link>
            <Link
              to="/services"
              className="inline-flex items-center justify-center rounded-lg border border-[#DCE7F8] bg-white px-5 py-2.5 text-sm font-semibold text-[#061A3A] hover:border-[#087BFF]"
            >
              View Services
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
