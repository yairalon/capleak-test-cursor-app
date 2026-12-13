import { Link } from 'react-router-dom'
import { Layout } from '../components/Layout'
import { useAuth } from '../context/AuthContext'

export function Landing() {
  const { user } = useAuth()

  return (
    <Layout variant="marketing">
      <section className="hero">
        <div className="hero-plane" aria-hidden="true" />
        <div className="hero-copy">
          <p className="brand-mark">TeamNotes</p>
          <h1>Your private notes, always within reach.</h1>
          <p className="lede">
            Sign up, jot things down, and keep every note locked to your account—right in the
            browser.
          </p>
          <div className="cta-row">
            {user ? (
              <Link to="/dashboard" className="btn">
                Open dashboard
              </Link>
            ) : (
              <>
                <Link to="/signup" className="btn">
                  Get started
                </Link>
                <Link to="/login" className="btn btn-ghost">
                  Log in
                </Link>
              </>
            )}
          </div>
        </div>
      </section>
    </Layout>
  )
}
