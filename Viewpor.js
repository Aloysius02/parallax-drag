function updateSlidePositions() {
    const track = document.querySelector(".slide-track");
    const sequences = Array.from(track.children); // each is one sequence
    const sequenceWidth = state.slideWidth * totalSlideCount;

    // Translate the track
    track.style.transform = `translate3d(${state.currentX}px, 0, 0)`;

    // Get viewport boundaries
    const viewportLeft = 0;
    const viewportRight = window.innerWidth;

    // Check first sequence (left-most)
    const firstSeq = sequences[0];
    const firstRect = firstSeq.getBoundingClientRect();

    if (firstRect.right < viewportLeft) {
        // first sequence fully out of view (left side)
        track.appendChild(firstSeq); // move it to the end
        state.currentX += sequenceWidth; // adjust position to compensate
        state.targetX += sequenceWidth;
    }

    // Check last sequence (right-most)
    const lastSeq = sequences[sequences.length - 1];
    const lastRect = lastSeq.getBoundingClientRect();

    if (lastRect.left > viewportRight) {
        // last sequence fully out of view (right side)
        track.prepend(lastSeq); // move it to the start
        state.currentX -= sequenceWidth; // adjust position to compensate
        state.targetX -= sequenceWidth;
    }
}