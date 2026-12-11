// Temporary, fail-closed patch for Reveal.js 6.0.2's embedded Speaker View.
// Upstream: https://github.com/hakimel/reveal.js/blob/6.0.2/plugin/notes/speaker-view.html#L384-L438
// Keep the upstream same-origin guard; accept only the documented string protocol.
export function patchSpeakerView(source, version) {
  if (version !== "6.0.2") {
    throw new Error("Reavalie o patch do Speaker View para Reveal.js " + version);
  }
  // The HTML is embedded verbatim in the distributed JavaScript template literal.
  const pattern = /clearTimeout\( connectionTimeout \);\s*connectionStatus\.style\.display = 'none';\s*var data = JSON\.parse\( event\.data \);/g;
  if ([...source.matchAll(pattern)].length !== 1) {
    throw new Error("Bloco de mensagens do Speaker View não encontrado de forma inequívoca");
  }
  return source.replace(pattern, [
    "if( typeof event.data !== 'string' ) return;",
    "var data;",
    "try { data = JSON.parse( event.data ); } catch( error ) { return; }",
    "if( !data || typeof data !== 'object' || Array.isArray( data ) ) return;",
    "if( data.namespace === 'reveal-notes' ) {",
    "  if( event.source !== window.opener ) return;",
    "  if( data.type === 'return' ) {",
    "    if( !Object.prototype.hasOwnProperty.call( pendingCalls, data.callId ) || typeof pendingCalls[data.callId] !== 'function' ) return;",
    "  } else if( data.type === 'connect' || data.type === 'state' ) {",
    "    if( !data.state || typeof data.state !== 'object' || Array.isArray( data.state ) ) return;",
    "    if( data.type === 'connect' && typeof data.url !== 'string' ) return;",
    "  } else return;",
    "} else if( data.namespace === 'reveal' ) {",
    "  if( !currentSlide || event.source !== currentSlide.contentWindow || typeof data.eventName !== 'string' ) return;",
    "  if( !data.state || typeof data.state !== 'object' || Array.isArray( data.state ) ) return;",
    "} else return;",
    "clearTimeout( connectionTimeout );",
    "connectionStatus.style.display = 'none';"
  ].join("\n\t\t\t\t\t"));
}
