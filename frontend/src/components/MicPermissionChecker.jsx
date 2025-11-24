import React, { useEffect } from 'react';

/**
 * Microphone Permission Checker component for the application.
 *
 * Checks microphone permission status when mounted and alerts the user if access is denied.
 * Uses the Permissions API when available, falling back to a short getUserMedia probe.
 * Subscribes to permission changes (when supported) and will alert again if microphone access
 * becomes denied during the session.
 *
 * Note: This component renders nothing (returns null) and is intended to be mounted once
 * at a high level (for example inside App or Header).
 *
 * @returns {null}
 */
export default function MicPermissionChecker() {
  useEffect(() => {
    const checkMic = async () => {
      try {
        if (navigator.permissions && navigator.permissions.query) {
          const status = await navigator.permissions.query({ name: 'microphone' });
          if (status.state === 'denied') {
            alert('Microphone access is blocked. Please enable microphone permissions in your browser settings and refresh the page.');
          }
          status.onchange = () => {
            if (status.state === 'denied') {
              alert('Microphone access has been blocked. Please enable microphone permissions in your browser settings and refresh the page.');
            }
          };
        } else if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            stream.getTracks().forEach(t => t.stop());
          } catch (err) {
            if (err && (err.name === 'NotAllowedError' || err.name === 'SecurityError' || err.name === 'PermissionDeniedError')) {
              alert('Microphone access is blocked. Please enable microphone permissions in your browser settings and refresh the page.');
            }
          }
        }
      } catch (e) {
        console.error('[MicPermissionChecker] microphone permission check failed', e);
      }
    };

    checkMic();
  }, []);

  return null;
}
