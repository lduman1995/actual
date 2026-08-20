import { useEffect, useRef, useState } from 'react';
import { Trans } from 'react-i18next';

import { Button } from '@actual-app/components/button';
import { Paragraph } from '@actual-app/components/paragraph';
import { theme } from '@actual-app/components/theme';
import { View } from '@actual-app/components/view';

const GRIST_SCRIPT_URL = 'https://grist-static.com/latest.js';
const GRIST_READY = 'actual-grist-ready';
const GRIST_CSV = 'actual-grist-csv';
const LOAD_TIMEOUT_MS = 45000;

type GristEmbedProps = {
  csv: string;
  documentName: string;
  onDownloadCsv: () => void;
};

export function GristEmbed({
  csv,
  documentName,
  onDownloadCsv,
}: GristEmbedProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) {
      return;
    }

    setFailed(false);

    const iframe = document.createElement('iframe');
    iframe.title = documentName;
    iframe.setAttribute('credentialless', '');
    iframe.style.border = '0';
    iframe.style.width = '100%';
    iframe.style.height = '100%';
    iframe.style.display = 'block';

    let ready = false;
    const timeoutId = window.setTimeout(() => {
      if (!ready) {
        setFailed(true);
      }
    }, LOAD_TIMEOUT_MS);

    function onMessage(event: MessageEvent) {
      if (event.source !== iframe.contentWindow) {
        return;
      }

      if (event.data?.type === GRIST_READY) {
        ready = true;
        window.clearTimeout(timeoutId);
        iframe.contentWindow?.postMessage(
          { type: GRIST_CSV, csv, name: documentName },
          '*',
        );
      }
    }

    window.addEventListener('message', onMessage);
    host.replaceChildren(iframe);
    iframe.srcdoc = gristHostPage();

    return () => {
      window.clearTimeout(timeoutId);
      window.removeEventListener('message', onMessage);
      host.replaceChildren();
    };
  }, [csv, documentName]);

  return (
    <View style={{ flex: 1, minHeight: 0, position: 'relative' }}>
      {failed && (
        <View
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
            backgroundColor: theme.pageBackground,
          }}
        >
          <Paragraph style={{ maxWidth: 480, textAlign: 'center' }}>
            <Trans>
              Grist could not load. This playground needs a Chromium browser and
              a network connection to a third-party CDN. You can still download
              the CSV dump.
            </Trans>
          </Paragraph>
          <Button variant="primary" onPress={onDownloadCsv}>
            <Trans>Download CSV</Trans>
          </Button>
        </View>
      )}
      <View ref={hostRef} style={{ flex: 1, minHeight: 0 }} />
    </View>
  );
}

function gristHostPage(): string {
  return `<!doctype html>
<html>
  <head>
    <meta charset="utf-8" />
    <style>
      html, body, #grist { margin: 0; height: 100%; width: 100%; }
      body { background: #fff; }
    </style>
    <script src="${GRIST_SCRIPT_URL}"></script>
  </head>
  <body>
    <div id="grist"></div>
    <script>
      window.addEventListener('message', function (event) {
        if (!event.data || event.data.type !== '${GRIST_CSV}') {
          return;
        }
        if (typeof bootstrapGrist !== 'function') {
          return;
        }
        bootstrapGrist({
          elementId: 'grist',
          initialContent: event.data.csv,
          name: event.data.name,
          singlePage: true
        });
      });
      window.parent.postMessage({ type: '${GRIST_READY}' }, '*');
    </script>
  </body>
</html>`;
}
