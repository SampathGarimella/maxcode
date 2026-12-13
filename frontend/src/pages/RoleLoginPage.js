import React, { useEffect, useRef, useState } from "react";
import PublicFooter from "../components/PublicFooter";
import PortalArt from "../components/PortalArt";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { ArrowLeft, Eye, EyeOff, UserCog, BriefcaseBusiness } from "lucide-react";
import LoginMenu from "../components/LoginMenu";
import "./public-auth.css";
import { useAuth } from "../context/AuthContext";
import { recordLoginEvent } from "../lib/api";
import {
  ROLE_HOME,
  ROLE_PORTAL_LABEL,
  ROLE_PORTAL_NAME,
  ROLE_STATUS,
} from "../lib/constants";

const CONFIG = {
  consultant: {
    title: "Consultant login",
    eyebrow: "Consultant portal",
    destination: "/consultant-dashboard",
    allowedRoles: ["consultant"],
    Icon: BriefcaseBusiness,
  },
  employee: {
    title: "Employee Login",
    eyebrow: "Operations portal",
    destination: "/employee-dashboard/hiring/candidates",
    allowedRoles: ["employee", "admin"],
    Icon: UserCog,
  },
};

const ROLE_LOGIN_SUPPORT_MESSAGE =
  "Please contact hr@saturnmax.com for portal access or any login issues.";

export default function RoleLoginPage({ role = "consultant" }) {
  const config = CONFIG[role] || CONFIG.consultant;
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const { signIn, signOut, user, loading, isFirebaseConfigured } = useAuth();
  const Icon = config.Icon;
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
    const target = ROLE_HOME[user.role] || "/";
    const samePortal = config.allowedRoles.includes(user.role);

    if (!samePortal) {
      const activePortal = ROLE_PORTAL_NAME[user.role] || "your portal";
      toast.warning(`You're already logged in to ${activePortal}.`, {
        description: `Log out first to use ${config.eyebrow}.`,
      });
    }

    navigate(target, { replace: true });
  }, [
    config.allowedRoles,
    config.eyebrow,
    loading,
    navigate,
    user?.role,
    user?.roleStatus,
    user?.uid,
  ]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isFirebaseConfigured) {
      toast.error(ROLE_LOGIN_SUPPORT_MESSAGE);
      return;
    }
    setBusy(true);
    try {
      const signedUser = await signIn({ email, password, keepSignedIn: true });
      if (signedUser?.roleStatus !== ROLE_STATUS.READY) {
        toast.error(signedUser?.roleError || "Your account role needs setup.");
        navigate(config.destination);
        return;
      }
      if (!config.allowedRoles.includes(signedUser.role)) {
        await signOut();
        toast.error(
          `This account belongs to ${ROLE_PORTAL_LABEL[signedUser?.role] || "another portal"}.`
        );
        return;
      }
      recordLoginEvent({
        name: email.split("@")[0],
        email,
        role: signedUser.role,
        title: config.title,
        mode: "firebase",
      }).catch(() => {});
      toast.success("Welcome back.", {
        description: `Opening ${ROLE_PORTAL_NAME[signedUser.role] || config.eyebrow}.`,
      });
      navigate(ROLE_HOME[signedUser.role] || config.destination);
    } catch (err) {
      if (err?.code === "auth/user-disabled") {
        toast.error("Your account is inactive. Contact hr@saturnmax.com.");
      } else if (err?.code === "auth/operation-not-allowed") {
        toast.error(ROLE_LOGIN_SUPPORT_MESSAGE);
      } else {
        toast.error(err?.message || "Sign-in failed. Please verify your credentials.");
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="public-auth public-auth--role footer-page">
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
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Home</span>
            </Link>
            <LoginMenu />
          </div>
        </div>
      </header>

      <main className="public-auth__main public-auth__main--split portal-role-layout">
        <section className="public-auth__intro">
          <div className="relative">
            <span className="public-auth__eyebrow">
              <Icon className="h-3.5 w-3.5" />
              {config.eyebrow}
            </span>
            <h1 className="public-auth__intro-title">
              {config.title}
            </h1>
            <p className="public-auth__intro-copy">
              Sign in with your assigned SaturnMax work account.
            </p>
          </div>
        </section>

        <section className="public-auth__card">
          <h2 className="public-auth__title">
            Sign in
          </h2>
          <p className="public-auth__description">
            Use your assigned work credentials to access this portal.
          </p>
          <p className="public-auth__notice">
            Use your invitation email to set your password. Contact{" "}
            <a href="mailto:hr@saturnmax.com" className="public-auth__inline-link">
              hr@saturnmax.com
            </a>{" "}
            if you need a new invite or password setup link.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="public-auth__label" htmlFor="role-login-email">Email address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className={inputClass}
                id="role-login-email"
                autoComplete="email"
              />
            </div>
            <div>
              <label className="public-auth__label" htmlFor="role-login-password">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className={`${inputClass} public-auth__input--password`}
                  id="role-login-password"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="public-auth__eye"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="public-auth__submit"
            >
              {busy ? "Signing in..." : `Sign in to ${config.eyebrow.toLowerCase()}`}
            </button>
          </form>

          {!isFirebaseConfigured && (
            <div className="mt-5 rounded-xl border border-dashed border-amber-300 bg-amber-50/70 p-4 text-sm text-amber-900 flex items-start gap-3">
              <div>
                <div className="font-semibold">Sign-in service unavailable</div>
                <div className="text-xs mt-0.5">
                  Please contact{" "}
                  <a href="mailto:hr@saturnmax.com" className="font-semibold underline">
                    hr@saturnmax.com
                  </a>{" "}
                  for portal access or any login issues.
                </div>
              </div>
            </div>
          )}
        </section>
        <PortalArt />
      </main>
      <PublicFooter />
    </div>
  );
}

const inputClass =
  "public-auth__input";
