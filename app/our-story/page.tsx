import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ShieldCheck, HeartHandshake, Compass, Users, Sparkles, MapPin, Mail, Award, CheckCircle2 } from 'lucide-react'

export const metadata: Metadata = {
  title: 'About Us — THE COBBLEROAD™ Genuine Leather Bags & Accessories',
  description:
    'Learn about THE COBBLEROAD™, our founder Satya Salil Pattnaik, master craftsman Arun Kumar, founding advisor Dr. Ashar Imam, and our self-funded heritage since 2014.',
}

export default function AboutUsPage() {
  return (
    <div style={{ backgroundColor: 'var(--colour-paper)', color: 'var(--colour-espresso)' }}>
      {/* ===== HERO / MANIFESTO ===== */}
      <section
        style={{
          backgroundColor: 'var(--colour-parchment)',
          borderBottom: '1px solid var(--colour-border)',
          padding: '5rem 0 4.5rem',
        }}
      >
        <div className="container-site" style={{ maxWidth: '52rem', textAlign: 'center' }}>
          <span className="section-label" style={{ marginBottom: '1rem', display: 'inline-block' }}>
            About Us
          </span>
          <h1
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: 'clamp(2.25rem, 5vw, 3.75rem)',
              fontWeight: 400,
              lineHeight: 1.15,
              marginBottom: '1.75rem',
              color: 'var(--colour-espresso)',
            }}
          >
            Handmade with a Passion for Craftsmanship Since 2014.
          </h1>
          <p
            style={{
              fontSize: '1.125rem',
              lineHeight: 1.85,
              color: 'var(--colour-charcoal)',
              opacity: 0.9,
              marginBottom: '1.5rem',
            }}
          >
            Hi there! We are <strong>THE COBBLEROAD™</strong>, a team of dedicated professionals that has been making handcrafted leather products since 2014. Our goal is to do quality things. Our mission is to inspire you every single day.
          </p>
          <p
            style={{
              fontSize: '1rem',
              lineHeight: 1.8,
              color: 'var(--colour-charcoal)',
              opacity: 0.8,
              maxWidth: '44rem',
              margin: '0 auto',
            }}
          >
            We love minimalism. We believe in pure form aesthetics and functionality without excess. Each of our products embodies our vision. We never specify how, when, or by whom our accessories are to be worn. We simply create them for people who share our values and our visual, tactile, and emotional perception.
          </p>
        </div>
      </section>

      {/* ===== BRAIN CHILD SECTION ===== */}
      <section className="container-site section-padding" style={{ maxWidth: '64rem' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '4rem',
            alignItems: 'center',
            marginBottom: '6rem',
          }}
        >
          <div>
            <span className="section-label" style={{ marginBottom: '0.75rem', display: 'inline-block' }}>
              The Genesis
            </span>
            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '2.25rem',
                fontWeight: 400,
                marginBottom: '1.25rem',
                color: 'var(--colour-espresso)',
              }}
            >
              The Brainchild
            </h2>
            <p style={{ fontSize: '1.0625rem', lineHeight: 1.8, color: 'var(--colour-charcoal)', marginBottom: '1.25rem' }}>
              <strong>THE COBBLEROAD</strong> is the brainchild of <strong>Mr. Satya Salil Pattnaik</strong> (Founder & Director).
            </p>
            <p style={{ fontSize: '0.9375rem', lineHeight: 1.8, color: 'var(--colour-charcoal)', opacity: 0.85 }}>
              With his aspirations of venturing into business and his rebellious nature to create something genuinely different, starting a pure-craft leather atelier wasn’t a big surprise to most people who know him—especially his parents.
            </p>
          </div>
          <div
            style={{
              backgroundColor: 'var(--colour-parchment)',
              border: '1px solid var(--colour-border)',
              borderRadius: '2px',
              padding: '3rem 2.5rem',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <span style={{ fontSize: '0.625rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--colour-cognac)', fontWeight: 600, display: 'block', marginBottom: '0.75rem' }}>
              Atelier Ethos
            </span>
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem', fontWeight: 400, marginBottom: '1rem', color: 'var(--colour-espresso)' }}>
              &ldquo;One Material. A Thousand Journeys.&rdquo;
            </h3>
            <p style={{ fontSize: '0.875rem', lineHeight: 1.7, color: 'var(--colour-charcoal)', opacity: 0.8, marginBottom: '1.5rem' }}>
              Built from scratch without external shortcuts, founded on self-reliance, genuine materials, and honest Indian craftsmanship.
            </p>
            <div style={{ display: 'flex', gap: '1.5rem', borderTop: '1px solid var(--colour-border)', paddingTop: '1.25rem', fontSize: '0.8125rem', color: 'var(--colour-charcoal)', opacity: 0.85 }}>
              <div>
                <strong>Founded:</strong> 2014
              </div>
              <div>
                <strong>Base:</strong> Golden-I, Greater Noida, UP
              </div>
              <div>
                <strong>Status:</strong> 100% Self-Funded
              </div>
            </div>
          </div>
        </div>

        {/* ===== PEOPLE BEHIND THE COBBLEROAD ===== */}
        <div style={{ marginBottom: '6rem' }}>
          <div style={{ textAlign: 'center', maxWidth: '40rem', margin: '0 auto 3.5rem' }}>
            <span className="section-label" style={{ marginBottom: '0.75rem', display: 'inline-block' }}>
              The Team
            </span>
            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '2.25rem',
                fontWeight: 400,
                color: 'var(--colour-espresso)',
              }}
            >
              Who Are The People Behind THE COBBLEROAD?
            </h2>
            <p style={{ fontSize: '0.9375rem', color: 'var(--colour-charcoal)', opacity: 0.75, marginTop: '0.5rem' }}>
              Passionate specialists bringing design, strategic wisdom, and master leathercraft together.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '2.5rem',
            }}
          >
            {/* Person 1: Satya Salil Pattnaik */}
            <div
              style={{
                backgroundColor: 'var(--colour-parchment)',
                border: '1px solid var(--colour-border)',
                borderRadius: '2px',
                padding: '2.5rem 2rem',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div
                style={{
                  width: '3rem',
                  height: '3rem',
                  borderRadius: '50%',
                  backgroundColor: 'var(--colour-paper)',
                  color: 'var(--colour-cognac)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '1.25rem',
                }}
              >
                <Compass size={22} strokeWidth={1.5} />
              </div>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.375rem', fontWeight: 400, marginBottom: '0.25rem' }}>
                Mr. Satya Salil Pattnaik
              </h3>
              <span style={{ fontSize: '0.6875rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--colour-olive)', fontWeight: 600, marginBottom: '1.25rem' }}>
                Founder & Director
              </span>
              <p style={{ fontSize: '0.875rem', lineHeight: 1.75, color: 'var(--colour-charcoal)', opacity: 0.85 }}>
                After completing 4 years of engineering in Electrical and Electronics and attaining 2 years of work experience in an electrical meter manufacturing company, Mr. Satya Salil Pattnaik took the road less travelled. All he had was his eye for great design, his communication skills, and a deep passion towards sales. A self-taught marketer, he emphasizes that everyone spend at least an hour daily learning something new and leads by example.
              </p>
            </div>

            {/* Person 2: Dr. Ashar Imam */}
            <div
              style={{
                backgroundColor: 'var(--colour-parchment)',
                border: '1px solid var(--colour-border)',
                borderRadius: '2px',
                padding: '2.5rem 2rem',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div
                style={{
                  width: '3rem',
                  height: '3rem',
                  borderRadius: '50%',
                  backgroundColor: 'var(--colour-paper)',
                  color: 'var(--colour-cognac)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '1.25rem',
                }}
              >
                <HeartHandshake size={22} strokeWidth={1.5} />
              </div>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.375rem', fontWeight: 400, marginBottom: '0.25rem' }}>
                Dr. Ashar Imam
              </h3>
              <span style={{ fontSize: '0.6875rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--colour-olive)', fontWeight: 600, marginBottom: '1.25rem' }}>
                Founding Advisor & Early Investor
              </span>
              <p style={{ fontSize: '0.875rem', lineHeight: 1.75, color: 'var(--colour-charcoal)', opacity: 0.85 }}>
                The biggest support to this company when it was a startup in the year 2014 was provided by Dr. Ashar Imam, a medical Doctor at <strong>Jamia Hamdard University</strong> involved in teaching Anatomy with special interest in Preclinical Human Anatomy and Hospital Management. A published author and speaker with extensive experience in teaching and hospital administration, he was one of the initial investors who believed in this firm, providing ideas and mentorship to help the company grow.
              </p>
            </div>

            {/* Person 3: Arun Kumar */}
            <div
              style={{
                backgroundColor: 'var(--colour-parchment)',
                border: '1px solid var(--colour-border)',
                borderRadius: '2px',
                padding: '2.5rem 2rem',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div
                style={{
                  width: '3rem',
                  height: '3rem',
                  borderRadius: '50%',
                  backgroundColor: 'var(--colour-paper)',
                  color: 'var(--colour-cognac)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '1.25rem',
                }}
              >
                <Sparkles size={22} strokeWidth={1.5} />
              </div>
              <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.375rem', fontWeight: 400, marginBottom: '0.25rem' }}>
                Mr. Arun Kumar
              </h3>
              <span style={{ fontSize: '0.6875rem', letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--colour-olive)', fontWeight: 600, marginBottom: '1.25rem' }}>
                Master Leather Craftsman & Designer
              </span>
              <p style={{ fontSize: '0.875rem', lineHeight: 1.75, color: 'var(--colour-charcoal)', opacity: 0.85 }}>
                When you talk about product creativity & leather design, Mr. Arun Kumar speaks a different language. With rich experience working in the leather and retail industry for prominent brands, he brings invaluable expertise. He is the real backbone of the company with his excellent craftsmanship and deep experience in managing and inspiring our artisan workforce.
              </p>
            </div>
          </div>
        </div>

        {/* ===== INSPIRATION & GUIDING PRINCIPLES ===== */}
        <div
          style={{
            backgroundColor: 'var(--colour-parchment)',
            border: '1px solid var(--colour-border)',
            borderRadius: '2px',
            padding: '4rem 3rem',
            marginBottom: '6rem',
          }}
        >
          <div style={{ maxWidth: '44rem', marginBottom: '3rem' }}>
            <span className="section-label" style={{ marginBottom: '0.75rem', display: 'inline-block' }}>
              The Purpose
            </span>
            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '2.25rem',
                fontWeight: 400,
                marginBottom: '1.25rem',
                color: 'var(--colour-espresso)',
              }}
            >
              What Was The Inspiration Behind THE COBBLEROAD?
            </h2>
            <p style={{ fontSize: '0.9375rem', lineHeight: 1.8, color: 'var(--colour-charcoal)', opacity: 0.85 }}>
              Leather has got a huge market potential—that is a well-known fact. However, major brands that create leather accessories typically focus on either of two things:
            </p>
            <ul style={{ listStyleType: 'disc', paddingLeft: '1.5rem', marginTop: '0.75rem', fontSize: '0.9375rem', lineHeight: 1.75, color: 'var(--colour-charcoal)', opacity: 0.85 }}>
              <li>Exporting products overseas solely because it yields higher margins, or</li>
              <li>Pricing products into an inflated, inaccessible luxury tier.</li>
            </ul>
          </div>

          <div style={{ borderTop: '1px solid var(--colour-border)', paddingTop: '2.5rem' }}>
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.375rem', fontWeight: 400, marginBottom: '1.75rem', color: 'var(--colour-espresso)' }}>
              At THE COBBLEROAD, our direction is unequivocal:
            </h3>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '2rem',
              }}
            >
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                <CheckCircle2 size={20} style={{ color: 'var(--colour-olive)', flexShrink: 0, marginTop: '0.2rem' }} />
                <div>
                  <h4 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.35rem' }}>Ensure Good Quality</h4>
                  <p style={{ fontSize: '0.8125rem', lineHeight: 1.6, color: 'var(--colour-charcoal)', opacity: 0.8 }}>
                    Full-grain hides, solid metal hardware, and hand-finished detailing that lasts decades.
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                <CheckCircle2 size={20} style={{ color: 'var(--colour-olive)', flexShrink: 0, marginTop: '0.2rem' }} />
                <div>
                  <h4 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.35rem' }}>Fair & Affordable Pricing</h4>
                  <p style={{ fontSize: '0.8125rem', lineHeight: 1.6, color: 'var(--colour-charcoal)', opacity: 0.8 }}>
                    Honest pricing without exorbitant brand markups or wasteful middlemen.
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                <CheckCircle2 size={20} style={{ color: 'var(--colour-olive)', flexShrink: 0, marginTop: '0.2rem' }} />
                <div>
                  <h4 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '0.35rem' }}>Paramount Customer Service</h4>
                  <p style={{ fontSize: '0.8125rem', lineHeight: 1.6, color: 'var(--colour-charcoal)', opacity: 0.8 }}>
                    Attentive, human support for consultations, monogramming, and lifetime repairs.
                  </p>
                </div>
              </div>
            </div>
            <p style={{ fontSize: '0.875rem', color: 'var(--colour-charcoal)', opacity: 0.75, marginTop: '2rem', fontStyle: 'italic' }}>
              With that in mind, the brand has continually achieved its niche—as mirrored in our organic customer reviews across India and abroad.
            </p>
          </div>
        </div>

        {/* ===== DID THE COBBLEROAD GET FUNDING? ===== */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '3.5rem',
            alignItems: 'center',
            marginBottom: '6rem',
          }}
        >
          <div>
            <span className="section-label" style={{ marginBottom: '0.75rem', display: 'inline-block' }}>
              Independence
            </span>
            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '2.25rem',
                fontWeight: 400,
                marginBottom: '1.25rem',
                color: 'var(--colour-espresso)',
              }}
            >
              Did THE COBBLEROAD Get Funding?
            </h2>
            <p style={{ fontSize: '0.9375rem', lineHeight: 1.8, color: 'var(--colour-charcoal)', marginBottom: '1rem' }}>
              <strong>THE COBBLEROAD is still proudly a self-funded company.</strong>
            </p>
            <p style={{ fontSize: '0.9375rem', lineHeight: 1.8, color: 'var(--colour-charcoal)', opacity: 0.85 }}>
              Mr. Satya Salil Pattnaik believes that the foundation of a business should be a harmonious blend of traditional and modern: traditional in its ethics—building the company strictly on real profits and customer satisfaction—and modern in its approach to digital reach and direct engagement. Funding should come in only if strictly necessary for a specific purpose.
            </p>
          </div>

          <div
            style={{
              backgroundColor: 'var(--colour-espresso)',
              color: 'var(--colour-ivory)',
              padding: '3rem 2.5rem',
              borderRadius: '2px',
            }}
          >
            <span style={{ fontSize: '0.625rem', letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--colour-cognac-light)', fontWeight: 600, display: 'block', marginBottom: '0.75rem' }}>
              Location & Team
            </span>
            <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.625rem', fontWeight: 400, marginBottom: '1rem', color: 'var(--colour-ivory)' }}>
              Where Is THE COBBLEROAD Located?
            </h3>
            <p style={{ fontSize: '0.875rem', lineHeight: 1.7, opacity: 0.85, marginBottom: '1.5rem' }}>
              Our company is located at <strong>Golden-I Techzone 4, Greater Noida, UP 201306</strong>. Our dedicated workshop team of more than 15 artisans and specialists works every day to ensure that you receive heirloom-quality goods that will serve you faithfully for your entire life.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem', opacity: 0.75 }}>
              <MapPin size={15} style={{ color: 'var(--colour-cognac-light)' }} />
              <span>Headquartered at Golden-I Techzone 4, Greater Noida, UP 201306</span>
            </div>
          </div>
        </div>

        {/* ===== LIFETIME CONSTRUCTION GUARANTEE ===== */}
        <div
          style={{
            border: '1px solid var(--colour-border)',
            backgroundColor: 'var(--colour-parchment)',
            borderRadius: '2px',
            padding: '3.5rem 3rem',
            marginBottom: '6rem',
            textAlign: 'center',
          }}
        >
          <div
            style={{
              width: '3.5rem',
              height: '3.5rem',
              borderRadius: '50%',
              backgroundColor: 'var(--colour-paper)',
              color: 'var(--colour-cognac)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 1.5rem',
            }}
          >
            <ShieldCheck size={26} strokeWidth={1.5} />
          </div>
          <span className="section-label" style={{ marginBottom: '0.5rem', display: 'inline-block' }}>
            Our Promise
          </span>
          <h2
            style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '2.25rem',
              fontWeight: 400,
              marginBottom: '1rem',
              color: 'var(--colour-espresso)',
            }}
          >
            Lifetime Construction Guarantee
          </h2>
          <p
            style={{
              fontSize: '1rem',
              lineHeight: 1.8,
              color: 'var(--colour-charcoal)',
              opacity: 0.85,
              maxWidth: '42rem',
              margin: '0 auto 1.75rem',
            }}
          >
            We are proud to offer a lifetime guarantee on the construction of all our leather products. Our guarantee covers defects in the manufacturing and/or materials of the product. Have an issue? Just reach out to us and we’ll make it right.
          </p>
          <div
            style={{
              display: 'inline-flex',
              flexWrap: 'wrap',
              gap: '1.5rem',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '0.875rem',
            }}
          >
            <a
              href="mailto:support@thecobbleroad.com"
              style={{
                color: 'var(--colour-cognac)',
                textDecoration: 'underline',
                fontWeight: 500,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
              }}
            >
              <Mail size={15} /> support@thecobbleroad.com
            </a>
            <span style={{ opacity: 0.4 }}>•</span>
            <a
              href="mailto:tcartncrafts@gmail.com"
              style={{
                color: 'var(--colour-cognac)',
                textDecoration: 'underline',
                fontWeight: 500,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
              }}
            >
              <Mail size={15} /> tcartncrafts@gmail.com
            </a>
          </div>
        </div>

        {/* ===== #THECOBBLEROAD LIFESTYLE GALLERY (MATCHING SCREENSHOT) ===== */}
        <div style={{ marginBottom: '5rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <h2
              style={{
                fontFamily: 'var(--font-sans)',
                fontSize: '1.75rem',
                letterSpacing: '0.12em',
                fontWeight: 600,
                textTransform: 'uppercase',
                color: 'var(--colour-espresso)',
                marginBottom: '0.5rem',
              }}
            >
              #THECOBBLEROAD
            </h2>
            <p style={{ fontSize: '0.875rem', color: 'var(--colour-charcoal)', opacity: 0.7 }}>
              Crafted in India. Travelled across the globe.
            </p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '1.25rem',
            }}
          >
            <div style={{ position: 'relative', aspectRatio: '4/5', overflow: 'hidden', borderRadius: '2px', backgroundColor: 'var(--colour-parchment)' }}>
              <Image
                src="/images/lifestyle/lifestyle-desk.jpg"
                alt="#THECOBBLEROAD Leatherwork"
                fill
                sizes="(max-width: 640px) 100vw, 25vw"
                style={{ objectFit: 'cover' }}
              />
            </div>
            <div style={{ position: 'relative', aspectRatio: '4/5', overflow: 'hidden', borderRadius: '2px', backgroundColor: 'var(--colour-parchment)' }}>
              <Image
                src="/images/products/real/unfold-laptop-bag/unfold-laptop-bag-01.png"
                alt="#THECOBBLEROAD 2Unfold Heritage Laptop Bag"
                fill
                sizes="(max-width: 640px) 100vw, 25vw"
                style={{ objectFit: 'cover' }}
              />
            </div>
            <div style={{ position: 'relative', aspectRatio: '4/5', overflow: 'hidden', borderRadius: '2px', backgroundColor: 'var(--colour-parchment)' }}>
              <Image
                src="/images/products/real/shoe-compartment-duffle/shoe-compartment-duffle-06.png"
                alt="#THECOBBLEROAD Duffle in Action"
                fill
                sizes="(max-width: 640px) 100vw, 25vw"
                style={{ objectFit: 'cover' }}
              />
            </div>
            <div style={{ position: 'relative', aspectRatio: '4/5', overflow: 'hidden', borderRadius: '2px', backgroundColor: 'var(--colour-parchment)' }}>
              <Image
                src="/images/hero/hero-briefcase.jpg"
                alt="#THECOBBLEROAD Advocate Briefcase"
                fill
                sizes="(max-width: 640px) 100vw, 25vw"
                style={{ objectFit: 'cover' }}
              />
            </div>
          </div>
        </div>

        {/* ===== BOTTOM CTA ===== */}
        <div style={{ textAlign: 'center', padding: '2rem 0 1rem' }}>
          <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '2.25rem', fontWeight: 400, marginBottom: '1rem' }}>
            Experience Genuine Leather
          </h2>
          <p style={{ fontSize: '0.9375rem', color: 'var(--colour-charcoal)', opacity: 0.8, maxWidth: '28rem', margin: '0 auto 2rem' }}>
            Explore our timeless collection of handcrafted briefcases, backpacks, duffles, and accessories.
          </p>
          <Link
            href="/shop"
            className="btn btn-primary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.875rem 2.25rem' }}
          >
            Explore the Collection <ArrowRight size={15} />
          </Link>
        </div>
      </section>
    </div>
  )
}
