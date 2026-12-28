"use client";

import React, { useEffect, useState } from "react";
import Script from "next/script";

interface ConsentGatedAnalyticsProps {
  gaId?: string;
  clarityId?: string;
  tawkPropertyId?: string;
  tawkWidgetId?: string;
}

export default function ConsentGatedAnalytics({
  gaId,
  clarityId,
  tawkPropertyId,
  tawkWidgetId,
}: ConsentGatedAnalyticsProps) {
  const [consented, setConsented] = useState(false);

  useEffect(() => {
    const syncConsent = () => {
      try {
        setConsented(localStorage.getItem("tauheed_cookie_consent") === "accepted");
      } catch {
        setConsented(false);
      }
    };

    syncConsent();
    window.addEventListener("tauheed-consent-updated", syncConsent);
    window.addEventListener("storage", syncConsent);
    return () => {
      window.removeEventListener("tauheed-consent-updated", syncConsent);
      window.removeEventListener("storage", syncConsent);
    };
  }, []);

  if (!consented) return null;

  return (
    <>
      {gaId && (
        <>
          <Script
            src={
              gaId.startsWith("GTM-")
                ? `https://www.googletagmanager.com/gtm.js?id=${gaId}`
                : `https://www.googletagmanager.com/gtag/js?id=${gaId}`
            }
            strategy="afterInteractive"
          />
          <Script id="google-analytics" strategy="afterInteractive">
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              window.gtag = gtag;
              gtag('js', new Date());
              gtag('config', '${gaId}', {
                page_path: window.location.pathname,
              });
            `}
          </Script>
        </>
      )}

      {clarityId && (
        <Script id="ms-clarity" strategy="afterInteractive">
          {`
            (function(c,l,a,r,i,t,y){
              c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
              t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
              y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
            })(window, document, "clarity", "script", "${clarityId}");
          `}
        </Script>
      )}

      {tawkPropertyId && tawkWidgetId && (
        <Script id="tawkto-chat" strategy="afterInteractive">
          {`
            var Tawk_API=Tawk_API||{}, Tawk_LoadStart=new Date();
            (function(){
              var s1=document.createElement("script"),s0=document.getElementsByTagName("script")[0];
              s1.async=true;
              s1.src='https://embed.tawk.to/${tawkPropertyId}/${tawkWidgetId}';
              s1.charset='UTF-8';
              s1.setAttribute('crossorigin','*');
              s0.parentNode.insertBefore(s1,s0);
            })();
          `}
        </Script>
      )}
    </>
  );
}
