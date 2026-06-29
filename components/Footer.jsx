"use client";

import CartierLogo from "./CartierLogo";
import { SERVICES, NAV } from "@/lib/data";
import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <>
      <section id="appointment" className={styles.appt} data-htheme="light">
        <div className="wrap">
          <header className={styles.apptHead}>
            <span className={styles.k} data-reveal>
              The Maison at your service
            </span>
            <h2 className={styles.apptTitle} data-reveal data-reveal-delay="1">
              Make an Appointment
            </h2>
            <p className="lede" style={{ margin: "0 auto" }} data-reveal data-reveal-delay="2">
              To discover more about our Maison, a creation, or our services —
              our advisors in Dubai will welcome you.
            </p>
            <div className={styles.apptBtn} data-reveal data-reveal-delay="3">
              <button className="btn-ghost">
                <span>Book an appointment</span>
              </button>
            </div>
          </header>

          <div className={styles.services}>
            {SERVICES.map((s, i) => (
              <div className={styles.service} key={s.title} data-reveal data-reveal-delay={i}>
                <span className={styles.sno}>
                  {String(i + 1).padStart(2, "0")} / 03
                </span>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className={styles.footer} data-htheme="dark">
        <div className="wrap">
          <div className={styles.footTop}>
            <div>
              <CartierLogo className={styles.footLogo} />
              <p className={styles.footTagline}>
                Crafted beyond luxury, in the heart of Dubai.
              </p>
            </div>
            <div className={styles.col}>
              <h4>Explore</h4>
              <ul>
                {NAV.map((n) => (
                  <li key={n.href}>
                    <a href={n.href}>{n.label}</a>
                  </li>
                ))}
              </ul>
            </div>
            <div className={styles.col}>
              <h4>Client Care</h4>
              <ul>
                <li><a href="#appointment">Make an Appointment</a></li>
                <li><a href="#appointment">Complimentary Delivery</a></li>
                <li><a href="#appointment">Easy Return or Exchange</a></li>
                <li><a href="#appointment">Free Gift Wrapping</a></li>
              </ul>
            </div>
          </div>
          <div className={styles.footBottom}>
            <span>© {new Date().getFullYear()} Cartier — Dubai. All rights reserved.</span>
            <span className={styles.made}>An Immersive Maison Experience</span>
          </div>
        </div>
      </footer>
    </>
  );
}
