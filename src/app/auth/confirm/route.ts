import { type EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://dngt.io";

const TOKENOMICS_URL = `${SITE_URL}/tokenomics`;
const LOGIN_URL = `${SITE_URL}/login`;

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function welcomeEmailHtml(name: string) {
  const safeName = escapeHtml(
    name?.trim() || "CO-OWNER",
  );

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta
    name="viewport"
    content="width=device-width, initial-scale=1.0"
  />

  <title>Welcome to DNGT</title>
</head>

<body
  style="
    margin:0;
    padding:0;
    background:#F4F4F0;
    color:#071A2F;
    font-family:Arial,Helvetica,sans-serif;
  "
>

  <div
    style="
      padding:40px 16px;
      background:#F4F4F0;
    "
  >

    <div
      style="
        max-width:620px;
        margin:0 auto;
        background:#ffffff;
        border:1px solid rgba(0,59,115,0.10);
      "
    >

      <!-- HEADER -->

      <div
        style="
          background:#003B73;
          padding:28px 32px;
        "
      >

        <div style="text-align:center;">
          <img
            src="https://dngt.io/logo-1.png"
            alt="DNGT"
            width="140"
            style="
              display:block;
              width:140px;
              max-width:100%;
              height:auto;
              margin:0 auto;
              border:0;
            "
          />

          <div
            style="
              margin-top:12px;
              font-size:8px;
              line-height:1;
              font-weight:900;
              letter-spacing:2px;
              color:rgba(255,255,255,0.45);
            "
          >
            THE MEME IPO
          </div>
        </div>

      </div>


      <!-- YELLOW STRIP -->

      <div
        style="
          height:7px;
          background:#F5E900;
        "
      ></div>


      <!-- CONTENT -->

      <div style="padding:42px 32px 38px;">

        <div
          style="
            font-size:8px;
            font-weight:900;
            letter-spacing:2px;
            color:#003B73;
          "
        >
          ACCOUNT VERIFIED
        </div>


        <h1
          style="
            margin:16px 0 0;
            font-size:48px;
            line-height:0.88;
            letter-spacing:-3px;
            font-weight:900;
            color:#003B73;
          "
        >
          WELCOME,<br />
          CO-OWNER<span style="color:#F5E900;">.</span>
        </h1>


        <p
          style="
            margin:28px 0 0;
            font-size:16px;
            line-height:1.6;
            font-weight:700;
            color:#071A2F;
          "
        >
          ${safeName}, your email is verified.
        </p>


        <p
          style="
            margin:12px 0 0;
            font-size:14px;
            line-height:1.75;
            color:rgba(7,26,47,0.58);
          "
        >
          Your DNGT account is officially live.
          And just like that...
          <strong>you're part of DNGT.</strong>
        </p>


        <!-- BIG STATEMENT -->

        <div
          style="
            margin-top:30px;
            padding:24px;
            background:#F4F4F0;
            border-left:5px solid #F5E900;
          "
        >

          <div
            style="
              font-size:9px;
              font-weight:900;
              letter-spacing:1.8px;
              color:#003B73;
            "
          >
            NOT DANGOTE.
          </div>

          <div
            style="
              margin-top:8px;
              font-size:25px;
              line-height:1.1;
              font-weight:900;
              letter-spacing:-1px;
              color:#003B73;
            "
          >
            THE INTERNET'S VERSION.
          </div>

        </div>


        <!-- WHAT IS DNGT -->

        <div style="margin-top:34px;">

          <div
            style="
              font-size:8px;
              font-weight:900;
              letter-spacing:2px;
              color:rgba(0,59,115,0.38);
            "
          >
            SO, WHAT DID YOU JUST JOIN?
          </div>

          <p
            style="
              margin:12px 0 0;
              font-size:14px;
              line-height:1.75;
              color:rgba(7,26,47,0.60);
            "
          >
            $DNGT is an independent meme token inspired
            by the energy, conversation and internet culture
            surrounding the Dangote Refinery IPO.
          </p>

        </div>


        <!-- STATS -->

        <div
          style="
            margin-top:30px;
            border:1px solid rgba(0,59,115,0.10);
          "
        >

          <div
            style="
              padding:20px;
              border-bottom:1px solid rgba(0,59,115,0.10);
            "
          >

            <div
              style="
                font-size:8px;
                font-weight:900;
                letter-spacing:1.7px;
                color:rgba(0,59,115,0.38);
              "
            >
              TOTAL SUPPLY
            </div>

            <div
              style="
                margin-top:7px;
                font-size:25px;
                font-weight:900;
                color:#003B73;
              "
            >
              4.1B $DNGT
            </div>

          </div>


          <div
            style="
              padding:20px;
              border-bottom:1px solid rgba(0,59,115,0.10);
            "
          >

            <div
              style="
                font-size:8px;
                font-weight:900;
                letter-spacing:1.7px;
                color:rgba(0,59,115,0.38);
              "
            >
              PRIMARY PRICE
            </div>

            <div
              style="
                margin-top:7px;
                font-size:25px;
                font-weight:900;
                color:#003B73;
              "
            >
              ₦5.25
            </div>

          </div>


          <div style="padding:20px;">

            <div
              style="
                font-size:8px;
                font-weight:900;
                letter-spacing:1.7px;
                color:rgba(0,59,115,0.38);
              "
            >
              TRADING OPENS
            </div>

            <div
              style="
                margin-top:7px;
                font-size:25px;
                font-weight:900;
                color:#003B73;
              "
            >
              OCTOBER 13
            </div>

          </div>

        </div>


        <!-- CTA -->

        <div style="margin-top:32px;">

          <a
            href="${TOKENOMICS_URL}"
            style="
              display:inline-block;
              background:#003B73;
              color:#ffffff;
              text-decoration:none;
              padding:17px 22px;
              font-size:9px;
              font-weight:900;
              letter-spacing:1.6px;
            "
          >
            EXPLORE $DNGT →
          </a>

        </div>


        <div style="margin-top:12px;">

          <a
            href="${LOGIN_URL}"
            style="
              display:inline-block;
              border:1px solid rgba(0,59,115,0.18);
              color:#003B73;
              text-decoration:none;
              padding:17px 22px;
              font-size:9px;
              font-weight:900;
              letter-spacing:1.6px;
            "
          >
            GO TO MY ACCOUNT →
          </a>

        </div>


        <!-- DISCLAIMER -->

        <div
          style="
            margin-top:38px;
            padding-top:24px;
            border-top:1px solid rgba(0,59,115,0.10);
          "
        >

          <p
            style="
              margin:0;
              font-size:10px;
              line-height:1.7;
              color:rgba(7,26,47,0.38);
            "
          >
            $DNGT is an independent meme token inspired by
            the Dangote Refinery IPO and Nigerian internet
            culture. It is not issued by, sponsored by,
            endorsed by or affiliated with Dangote Industries.
          </p>

        </div>

      </div>


      <!-- FOOTER -->

      <div
        style="
          background:#071A2F;
          padding:26px 32px;
        "
      >

        <div
          style="
            font-size:8px;
            font-weight:900;
            letter-spacing:1.6px;
            color:rgba(255,255,255,0.45);
          "
        >
          THE DNGT TEAM
        </div>

        <div
          style="
            margin-top:9px;
            font-size:8px;
            color:rgba(255,255,255,0.22);
          "
        >
          MEMES. CULTURE. COMMUNITY.
        </div>

      </div>

    </div>

  </div>

</body>
</html>
`;
}


async function sendWelcomeEmail({
  email,
  name,
}: {
  email: string;
  name: string;
}) {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    console.error(
      "RESEND_API_KEY is not configured.",
    );

    return false;
  }

  const response = await fetch(
    "https://api.resend.com/emails",
    {
      method: "POST",

      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        from: "The DNGT Team <hello@dngt.io>",
        to: [email],
        subject: "WELCOME, CO-OWNER.",
        html: welcomeEmailHtml(name),
      }),
    },
  );

  if (!response.ok) {
    const errorText = await response.text();

    console.error(
      "Welcome email failed:",
      errorText,
    );

    return false;
  }

  return true;
}


export async function GET(
  request: NextRequest,
) {
  const { searchParams } =
    new URL(request.url);

  const tokenHash =
    searchParams.get("token_hash");

  const type =
    searchParams.get("type") as
      | EmailOtpType
      | null;

  const supabase =
    await createClient();


  /*
   * ============================================================
   * VALIDATE VERIFICATION LINK
   * ============================================================
   */

  if (!tokenHash || !type) {
    return NextResponse.redirect(
      new URL(
        "/login?error=INVALID_VERIFICATION_LINK",
        request.url,
      ),
    );
  }


  /*
   * ============================================================
   * VERIFY EMAIL
   * ============================================================
   */

  const { error: verifyError } =
    await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type,
    });


  if (verifyError) {
    return NextResponse.redirect(
      new URL(
        `/login?error=${encodeURIComponent(
          "VERIFICATION LINK IS INVALID OR HAS EXPIRED.",
        )}`,
        request.url,
      ),
    );
  }


  /*
   * ============================================================
   * GET VERIFIED USER
   * ============================================================
   */

  const {
    data: {
      user,
    },
  } = await supabase.auth.getUser();


  if (user?.email) {

    /*
     * ----------------------------------------------------------
     * GET PROFILE
     * ----------------------------------------------------------
     */

    const {
      data: profile,
    } = await supabase
      .from("profiles")
      .select(
        "full_name, welcome_email_sent_at",
      )
      .eq("id", user.id)
      .maybeSingle();


    /*
     * ----------------------------------------------------------
     * SEND WELCOME EMAIL ONCE
     * ----------------------------------------------------------
     */

    if (
      profile &&
      !profile.welcome_email_sent_at
    ) {

      const sent =
        await sendWelcomeEmail({
          email: user.email,
          name: profile.full_name,
        });


      if (sent) {

        await supabase
          .from("profiles")
          .update({
            welcome_email_sent_at:
              new Date().toISOString(),
          })
          .eq("id", user.id)
          .is(
            "welcome_email_sent_at",
            null,
          );

      }

    }

  }


  /*
   * ============================================================
   * REDIRECT
   * ============================================================
   */

  return NextResponse.redirect(
    new URL(
      "/login?verified=success",
      request.url,
    ),
  );
}