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
  let patched = source.replace(pattern, [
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
    "  if( !currentSlide || !upcomingSlide || typeof data.eventName !== 'string' ) return;",
    "  if( event.source !== currentSlide.contentWindow && !(event.source === upcomingSlide.contentWindow && data.eventName === 'ready') ) return;",
    "  if( !data.state || typeof data.state !== 'object' || Array.isArray( data.state ) ) return;",
    "} else return;",
    "clearTimeout( connectionTimeout );",
    "connectionStatus.style.display = 'none';"
  ].join("\n\t\t\t\t\t"));

  // The initial state must be sent only after both frames are listening.
  // Upstream waits for the current preview alone; a slower upcoming iframe
  // can miss the initial setState/next messages and display the wrong slide.
  function replaceOnce(before, after) {
    const first = patched.indexOf(before);
    if (first < 0 || patched.indexOf(before, first + before.length) >= 0) {
      throw new Error("Trecho de sincronização do Speaker View não encontrado de forma inequívoca");
    }
    patched = patched.replace(before, after);
  }

  replaceOnce(
    "var connectionTimeout = setTimeout",
    "var currentPreviewReady = false, upcomingPreviewReady = false;\\n\\t\\t\\t\\tvar connectionTimeout = setTimeout"
      .replaceAll("\\n", "\n").replaceAll("\\t", "\t")
  );
  replaceOnce(
    "if( /ready/.test( data.eventName ) ) {",
    [
      "if( data.eventName === 'ready' ) {",
      "  if( event.source === currentSlide.contentWindow ) currentPreviewReady = true;",
      "  if( event.source === upcomingSlide.contentWindow ) upcomingPreviewReady = true;",
      "  if( !currentPreviewReady || !upcomingPreviewReady ) return;"
    ].join("\n\t\t\t\t\t\t")
  );
  replaceOnce(
    "'&scrollActivationWidth=false&controls=false' + hash",
    "'&scrollActivationWidth=false&controls=false&postMessageEvents=true' + hash"
  );
  return patched;
}
