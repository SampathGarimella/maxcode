import React, { useEffect, useRef, useState } from "react";
import PublicFooter from "../components/PublicFooter";
import PortalArt from "../components/PortalArt";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { ArrowLeft, BriefcaseBusiness, Eye, EyeOff, UserCog } from "lucide-react";
import LoginMenu from "../components/LoginMenu";
import "./public-auth.css";
import { useAuth } from "../context/AuthContext";
import {
  ROLE_HOME,
  ROLE_PORTAL_LABEL,
  ROLE_PORTAL_NAME,
  ROLE_STATUS,
  ROLES,
} from "../lib/constants";

const TABS = [
  { id: "signin", label: "Sign in" },
  { id: "signup", label: "Create account" },
];

const AUTH_DISABLED_MESSAGE =
  "Please share your resume and contact details to info@saturnmax.com.";

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState(searchParams.get("mode") === "signup" ? "signup" : "signin");
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [keepSignedIn, setKeepSignedIn] = useState(false);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const applyJob = searchParams.get("applyJob") || window.sessionStorage.getItem("saturnmax.pendingApplyJob") || "";
  const candidateTarget = applyJob ? `/dashboard/jobs?applyJob=${encodeURIComponent(applyJob)}` : "/dashboard";
  const linkedInEnabled = process.env.REACT_APP_ENABLE_LINKEDIN_LOGIN === "true";
  const {
    signIn,
    signUp,
    signInWithGoogle,
    signInWithLinkedIn,
    sendReset,
    signOut,
    user,
    loading,
    isFirebaseConfigured,
  } = useAuth();
  const redirectNoticeShown = useRef(false);

  useEffect(() => {
    if (
      loading ||
      redirectNoticeShown.current ||
      !user?.uid ||
      user.roleStatus !== ROLE_STATUS.READY ||
      !user.role
    ) {
      return;
    }

    redirectNoticeShown.current = true;
    const target = user.role === ROLES.CANDIDATE ? candidateTarget : ROLE_HOME[user.role] || "/";

    if (user.role !== ROLES.CANDIDATE) {
      const activePortal = ROLE_PORTAL_NAME[user.role] || "your portal";
      toast.warning(`You're already logged in to ${activePortal}.`, {
        description: "Log out first to use Candidate Portal.",
      });
    }

    navigate(target, { replace: true });
  }, [candidateTarget, loading, navigate, user?.role, user?.roleStatus, user?.uid]);

  const handleError = (err) => {
    const code = err?.code || "";
    const map = {
      "auth/invalid-credential": "Wrong email or password.",
      "auth/invalid-email": "That email address isn't valid.",
      "auth/user-not-found": "No account found with that email.",
      "auth/user-disabled": "Your account is inactive. Contact hr@saturnmax.com.",
      "auth/wrong-password": "Wrong email or password.",
      "auth/email-already-in-use": "An account with that email already exists.",
      "auth/weak-password": "Password must be at least 6 characters.",
      "auth/popup-blocked": "Browser blocked the sign-in popup. Please allow popups.",
      "auth/popup-closed-by-user": "Sign-in popup closed before completing.",
      "auth/unauthorized-domain": "This sign-in domain is not authorized.",
      "auth/operation-not-allowed": AUTH_DISABLED_MESSAGE,
    };
    toast.error(map[code] || err?.message || "Something went wrong. Try again.");
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    if (!isFirebaseConfigured) {
      toast.error("Sign in is temporarily unavailable. Please contact support.");
      return;
    }
    setBusy(true);
    try {
      let signedUser = null;
      if (tab === "signin") {
        signedUser = await signIn({ email, password, keepSignedIn });
        if (signedUser?.roleStatus !== ROLE_STATUS.READY) {
          toast.error(signedUser?.roleError || "Your account role needs setup.");
          navigate("/dashboard");
          return;
        }
        if (signedUser.role !== ROLES.CANDIDATE) {
          await signOut();
          toast.error(
            `This account belongs to ${ROLE_PORTAL_LABEL[signedUser.role] || "another portal"}.`
          );
          return;
        }
        toast.success("Welcome back.", {
          description: "Opening Candidate Portal.",
        });
      } else {
        signedUser = await signUp({ email, password, name, keepSignedIn });
        if (signedUser?.roleStatus !== ROLE_STATUS.READY) {
          toast.error(signedUser?.roleError || "Your account role needs setup.");
          navigate("/dashboard");
          return;
        }
        toast.success("Account created.", {
          description: "Please verify your email from the link we sent. Opening Candidate Portal.",
        });
      }
      if (applyJob) window.sessionStorage.setItem("saturnmax.pendingApplyJob", applyJob);
      navigate(candidateTarget);
    } catch (err) {
      handleError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleOAuth = async (provider) => {
    if (!isFirebaseConfigured) {
      toast.error(`${provider} sign-in is temporarily unavailable.`);
      return;
    }
    setBusy(true);
    try {
      let signedUser = null;
      if (provider === "Google") {
        signedUser = await signInWithGoogle();
      } else {
        signedUser = await signInWithLinkedIn();
      }
      if (signedUser?.roleStatus !== ROLE_STATUS.READY) {
        toast.error(signedUser?.roleError || "Your account role needs setup.");
        navigate("/dashboard");
        return;
      }
      if (signedUser.role !== ROLES.CANDIDATE) {
        await signOut();
        toast.error(
          `This account belongs to ${ROLE_PORTAL_LABEL[signedUser.role] || "another portal"}.`
        );
        return;
      }
      toast.success(`Signed in with ${provider}.`, {
        description: "Opening Candidate Portal.",
      });
      navigate(candidateTarget);
    } catch (err) {
      handleError(err);
    } finally {
      setBusy(false);
    }
  };

  const handleForgot = async () => {
    if (!isFirebaseConfigured) {
      toast.error("Password reset is temporarily unavailable.");
      return;
    }
    if (!email) {
      toast.error("Enter your email first, then click Forgot password.");
      return;
    }
    try {
      await sendReset(email);
      toast.success(`Reset link sent to ${email}`);
    } catch (err) {
      handleError(err);
    }
  };

  return (
    <div className="public-auth public-auth--candidate footer-page">
      <header className="public-auth__header">
        <div className="public-auth__header-inner">
          <Link to="/" reloadDocument className="public-auth__brand" data-testid="brand-logo-link">
            <img src="/story/assets/saturnmax-mark.png" width="36" height="36" alt="" />
            <span>SaturnMax Technologies</span>
          </Link>
          <div className="public-auth__nav">
            <Link
              to="/"
              reloadDocument
              className="public-auth__home-link"
              data-testid="back-to-home"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Home</span>
            </Link>
            <LoginMenu />
          </div>
        </div>
      </header>

      <main className="public-auth__main">
        <div className="portal-candidate-layout">
          <div className="public-auth__candidate-column" data-mode={tab}>
            <div className="public-auth__tabs" role="tablist" aria-label="Candidate account">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  role="tab"
                  onClick={() => setTab(t.id)}
                  data-testid={`tab-${t.id}`}
                  aria-selected={tab === t.id}
                  type="button"
                  className="public-auth__tab"
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="public-auth__card">
              <span className="public-auth__eyebrow">Candidate portal</span>
              {tab === "signin" ? (
                <>
                  <h1 className="public-auth__title">
                    Welcome back
                  </h1>
                  <p className="public-auth__description">
                    Sign in to your SaturnMax Technologies account to manage applications and messages.
                  </p>
                </>
              ) : (
                <>
                  <h1 className="public-auth__title">
                    Create your account
                  </h1>
                  <p className="public-auth__description">
                    Join SaturnMax Technologies as a candidate. Track applications, interviews, and messages in one place.
                  </p>
                </>
              )}

              <div className={`mt-6 grid gap-3 ${linkedInEnabled ? "grid-cols-2" : "grid-cols-1"}`}>
                <OAuthButton
                  onClick={() => handleOAuth("Google")}
                  dataTestId="oauth-google"
                  disabled={busy}
                >
                  <GoogleGlyph />
                  Google
                </OAuthButton>
                {linkedInEnabled && (
                  <OAuthButton
                    onClick={() => handleOAuth("LinkedIn")}
                    dataTestId="oauth-linkedin"
                    disabled={busy}
                  >
                    <LinkedInGlyph />
                    LinkedIn
                  </OAuthButton>
                )}
              </div>

              <div className="public-auth__separator">
                <div className="public-auth__rule" />
                <span className="text-xs">
                  or {tab === "signin" ? "sign in" : "sign up"} with email
                </span>
                <div className="public-auth__rule" />
              </div>

              <form onSubmit={handleEmailSubmit} className="space-y-4" data-testid="email-auth-form">
                {tab === "signup" && (
                  <div>
                    <label className="public-auth__label" htmlFor="signup-name">Full name</label>
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name"
                      className={inputClass}
                      id="signup-name" data-testid="signup-name"
                    />
                  </div>
                )}
                <div>
                  <label className="public-auth__label" htmlFor="login-email">Email address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className={inputClass}
                    id="login-email" data-testid="login-email"
                    autoComplete="email"
                  />
                </div>
                <div>
                  <label className="public-auth__label" htmlFor="login-password">Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Your password"
                      className={`${inputClass} public-auth__input--password`}
                      id="login-password" data-testid="login-password"
                      autoComplete={tab === "signin" ? "current-password" : "new-password"}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      className="public-auth__eye"
                      data-testid="toggle-password"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {tab === "signin" && (
                    <div className="mt-2 text-right">
                      <button
                        type="button"
                        onClick={handleForgot}
                        className="public-auth__inline-link"
                        data-testid="forgot-password"
                      >
                        Forgot password?
                      </button>
                    </div>
                  )}
                </div>

                {tab === "signin" && (
                  <label
                    className="public-auth__check-label"
                    data-testid="keep-signed-in-label"
                  >
                    <input
                      type="checkbox"
                      checked={keepSignedIn}
                      onChange={(e) => setKeepSignedIn(e.target.checked)}
                      className="public-auth__check"
                      data-testid="keep-signed-in"
                    />
                    Keep me signed in for 30 days
                  </label>
                )}

                {tab === "signup" && (
                  <p className="public-auth__notice">
                    By creating a candidate account, you agree that SaturnMax Technologies may use your submitted profile, resume, application, and contact details for hiring, consulting, and communication purposes.
                  </p>
                )}

                <button
                  type="submit"
                  disabled={busy}
                  className="public-auth__submit"
                  data-testid={tab === "signin" ? "signin-submit" : "signup-submit"}
                >
                  {busy
                    ? tab === "signin"
                      ? "Signing in..."
                      : "Creating account..."
                    : tab === "signin"
                    ? "Sign in to SaturnMax"
                    : "Create account"}
                </button>
              </form>

              <div className="public-auth__switch">
                {tab === "signin" ? (
                  <>
                    Don't have an account?{" "}
                    <button
                      onClick={() => setTab("signup")}
                      className="public-auth__inline-link"
                      data-testid="switch-to-signup"
                    >
                      Create one free
                    </button>
                  </>
                ) : (
                  <>
                    Already have an account?{" "}
                    <button
                      onClick={() => setTab("signin")}
                      className="public-auth__inline-link"
                      data-testid="switch-to-signin"
                    >
                      Sign in
                    </button>
                  </>
                )}
              </div>
            </div>

            {!isFirebaseConfigured && (
              <div
                className="mt-5 rounded-xl border border-dashed border-amber-300 bg-amber-50/60 p-4 text-sm text-amber-900 flex items-start gap-3"
                data-testid="firebase-status-banner"
              >
                <div>
                  <div className="font-semibold">Sign-in service unavailable</div>
                  <div className="text-xs mt-0.5">
                    Please contact{" "}
                    <a href="mailto:info@saturnmax.com" className="font-semibold underline">
                      info@saturnmax.com
                    </a>{" "}
                    for immediate access support.
                  </div>
                </div>
              </div>
            )}

            <div className="public-auth__alternates">
              <PortalLink
                to="/consultant-login"
                Icon={BriefcaseBusiness}
                title="Consultant Login"
                body="Project, pay, tax, onboarding, and documents."
              />
              <PortalLink
                to="/employee-login"
                Icon={UserCog}
                title="Employee Login"
                body="Candidates, consultants, client projects, and records."
              />
            </div>
          </div>
          <PortalArt />
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}

/* --- local ui bits --- */
const inputClass =
  "public-auth__input";

function OAuthButton({ onClick, children, dataTestId, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      data-testid={dataTestId}
      className="public-auth__oauth"
    >
      {children}
    </button>
  );
}

function GoogleGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4">
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.62v3h3.86c2.26-2.08 3.56-5.14 3.56-8.86Z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.87l-3.86-3c-1.07.72-2.44 1.16-4.07 1.16-3.12 0-5.76-2.11-6.7-4.94H1.3v3.1A11.99 11.99 0 0 0 12 24Z" />
      <path fill="#FBBC05" d="M5.3 14.35a7.2 7.2 0 0 1 0-4.7V6.55H1.3a12 12 0 0 0 0 10.9l4-3.1Z" />
      <path fill="#EA4335" d="M12 4.75c1.76 0 3.34.6 4.58 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0A11.99 11.99 0 0 0 1.3 6.55l4 3.1C6.24 6.86 8.88 4.75 12 4.75Z" />
    </svg>
  );
}

function LinkedInGlyph() {
  return (
    <span className="inline-flex h-5 w-5 items-center justify-center rounded bg-[#103A2B] text-white text-[10px] font-bold">
      in
    </span>
  );
}

function PortalLink({ to, Icon, title, body }) {
  return (
    <Link
      to={to}
      className="public-auth__portal-link"
    >
      <span className="public-auth__portal-icon">
        <Icon className="h-4 w-4" />
      </span>
      <div className="public-auth__portal-title">{title}</div>
      <p className="public-auth__portal-copy">{body}</p>
    </Link>
  );
}
