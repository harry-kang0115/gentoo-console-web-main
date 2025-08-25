interface IframeCheckResult {
  canEmbed: boolean;
  reason?: string;
}

/**
 * Checks if a URL can be embedded in an iframe by examining its headers
 * @param url The URL to check
 * @returns Promise<IframeCheckResult> indicating if the URL can be embedded and why not if it can't
 */
export const checkIframeEmbeddable = async (url: string): Promise<IframeCheckResult> => {
  try {
    // Ensure URL has protocol and check for mixed content
    const fullUrl = url.includes('http') ? url : `https://${url}`;
    if (typeof window !== 'undefined' && window.location.protocol === 'https:' && fullUrl.startsWith('http:')) {
      return {
        canEmbed: false,
        reason: 'Cannot load HTTP content in HTTPS page (mixed content)'
      };
    }

    // Try to parse the URL to validate it
    try {
      new URL(fullUrl);
    } catch {
      return {
        canEmbed: false,
        reason: 'Invalid URL format'
      };
    }
    
    const response = await fetch(fullUrl, {
      method: 'HEAD',  // We only need headers, not the full response
      mode: 'cors',    // Enable CORS
    });

    // Check response status
    if (!response.ok) {
      return {
        canEmbed: false,
        reason: `Server returned error status: ${response.status} ${response.statusText}`
      };
    }

    // Check if final URL is different from requested URL (redirects to different domain)
    const finalUrl = response.url;
    if (new URL(finalUrl).hostname !== new URL(fullUrl).hostname) {
      return {
        canEmbed: false,
        reason: `URL redirects to different domain: ${finalUrl}`
      };
    }

    const xFrameOptions = response.headers.get('x-frame-options');
    const csp = response.headers.get('content-security-policy');
    
    // Check X-Frame-Options header
    if (xFrameOptions) {
      const xfoValue = xFrameOptions.toUpperCase();
      if (xfoValue === 'DENY' || xfoValue === 'SAMEORIGIN') {
        return {
          canEmbed: false,
          reason: `X-Frame-Options header prevents embedding: ${xFrameOptions}`
        };
      }
    }

    // Check Content-Security-Policy frame-ancestors directive
    if (csp) {
      const frameAncestorsMatch = csp.match(/frame-ancestors\s+([^;]+)/i);
      if (frameAncestorsMatch) {
        const frameAncestors = frameAncestorsMatch[1].toLowerCase();
        // maybe TODO: check if our console domain is allowed
        return {
          canEmbed: false,
          reason: `Content-Security-Policy frame-ancestors directive restricts embedding: ${frameAncestorsMatch}`
        };
      }
    }

    return { canEmbed: true };
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.log('[DEBUG] checkIframeEmbeddable error:', errorMessage);
    // Categorize common network/DNS errors
    if (error instanceof TypeError && errorMessage.includes('fetch')) {
      return {
        canEmbed: false,
        reason: 'Network error: Site may be down or unreachable'
      };
    }
    if (error instanceof Error && errorMessage.includes('SSL')) {
      return {
        canEmbed: false,
        reason: 'SSL/TLS error: Invalid certificate or protocol'
      };
    }
    return {
      canEmbed: false,
      reason: `Failed to check headers: ${errorMessage}`
    };
  }
};
