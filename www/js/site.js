(function($) { // Begin jQuery
  $(function() { // DOM ready
    // If a link has a dropdown, add sub menu toggle.
    $('topnav ul li a:not(:only-child)').click(function(e) {
      $(this).siblings('.nav-dropdown').toggle();
      // Close one dropdown when selecting another
      $('.nav-dropdown').not($(this).siblings()).hide();
      e.stopPropagation();
    });
    // Clicking away from dropdown will remove the dropdown class
    $('html').click(function() {
      $('.nav-dropdown').hide();
    });
    // Toggle open and close nav styles on click
    $('#nav-toggle').click(function() {
      $('topnav ul').slideToggle();
    });
    $('topnav a').click(function() {
      $('topnav ul').slideToggle();
      $('#nav-toggle').removeClass('active');
    });
    // Hamburger to X toggle
    $('#nav-toggle').on('click', function() {
      this.classList.toggle('active');
    });
  }); // end DOM ready
})(jQuery); // end jQuery

$(document).ready(function() {

    // Variables
    var $codeSnippets = $('.code-example-body'),
        $nav = $('.navbar'),
        $body = $('body'),
        $window = $(window),
        $popoverLink = $('[data-popover]'),
        navOffsetTop = $nav.offset().top,
        $document = $(document),
        entityMap = {
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': '&quot;',
          "'": '&#39;',
          "/": '&#x2F;'
        }
  
    function init() {
      $window.on('scroll', onScroll)
      $window.on('resize', resize)
      $popoverLink.on('click', openPopover)
      $document.on('click', closePopover)
      $('a[href^="#"]').on('click', smoothScroll)
      // buildSnippets();
    }
  
    function smoothScroll(e) {
      e.preventDefault();
      $(document).off("scroll");
      var target = this.hash,
          menu = target;
      $target = $(target);
      $('html, body').stop().animate({
          'scrollTop': $target.offset().top-40
      }, 0, 'swing', function () {
          window.location.hash = target;
          $(document).on("scroll", onScroll);
      });
    }
  
    function openPopover(e) {
      e.preventDefault()
      closePopover();
      var popover = $($(this).data('popover'));
      popover.toggleClass('open')
      var distFromBottom =
        window.innerHeight - popover.offset().top + window.scrollY;
      if (distFromBottom < popover.height() + 20) {
        popover.toggleClass("open-top");
      } else {
        popover.toggleClass("open-bottom");
      }
      e.stopImmediatePropagation();
    }
  
    function closePopover(e) {
      if($('.popover.open').length > 0) {
        $('.popover').removeClass('open')
        $(".popover").removeClass("open-top");
        $(".popover").removeClass("open-bottom");
      }
    }
  
    $("#button").click(function() {
      $('html, body').animate({
          scrollTop: $("#elementtoScrollToID").offset().top
      }, 2000);
  });
  
    function resize() {
      $body.removeClass('has-docked-nav')
      navOffsetTop = $nav.offset().top
      onScroll()
    }
  
    function onScroll() {
      if(navOffsetTop < $window.scrollTop() && !$body.hasClass('has-docked-nav')) {
        $body.addClass('has-docked-nav')
      }
      if(navOffsetTop > $window.scrollTop() && $body.hasClass('has-docked-nav')) {
        $body.removeClass('has-docked-nav')
      }
    }
  
    function escapeHtml(string) {
      return String(string).replace(/[&<>"'\/]/g, function (s) {
        return entityMap[s];
      });
    }
  
    // function buildSnippets() {
    //   $codeSnippets.each(function() {
    //     var newContent = escapeHtml($(this).html())
    //     $(this).html(newContent)
    //   })
    // }
  
  
    init();
  
  });

// GA4: one "home_click" event per tracked link, parameter "button" = data-button value.
// Does not call preventDefault, so navigation is not blocked.
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a[data-button]');
  if (!a || typeof gtag !== 'function') return;
  gtag('event', 'home_click', {
    button: a.getAttribute('data-button'),
    link_url: a.href,
    transport_type: 'beacon'
  });
});

// Builds carousel (#builds on index.html): arrows and dots for the scrolling row of cards.
// The row itself is native scroll with snap, so it swipes on phones and works without this script.
// One dot per scroll position: 5 on phones (one card in view), 4 from 750px (two cards in view).
document.addEventListener('DOMContentLoaded', function () {
  var carousel = document.querySelector('.builds-carousel');
  if (!carousel) return;
  var track = carousel.querySelector('.builds-track');
  var cards = track.querySelectorAll('.build-card');
  var prev = carousel.querySelector('.builds-prev');
  var next = carousel.querySelector('.builds-next');
  var dotsBox = carousel.querySelector('.builds-dots');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var dots = [];
  if (cards.length < 2) return;

  function step() { return (cards[1].offsetLeft - cards[0].offsetLeft) || 1; }
  function maxScroll() { return track.scrollWidth - track.clientWidth; }
  function positions() { return Math.max(1, cards.length - Math.round(track.clientWidth / step()) + 1); }
  function current() {
    if (track.scrollLeft >= maxScroll() - 2) return positions() - 1;
    return Math.min(Math.round(track.scrollLeft / step()), positions() - 1);
  }
  function go(i) {
    track.scrollTo({ left: Math.min(i * step(), maxScroll()), behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  function update() {
    var i = current();
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft >= maxScroll() - 2;
    for (var k = 0; k < dots.length; k++) {
      dots[k].setAttribute('aria-current', k === i ? 'true' : 'false');
    }
  }

  function buildDots() {
    var n = positions();
    if (n === dots.length) return update();
    dotsBox.innerHTML = '';
    dots = [];
    for (var k = 0; k < n; k++) {
      var dot = document.createElement('button');
      dot.type = 'button';
      dot.setAttribute('aria-label', 'Show ' + cards[k].querySelector('.build-title').textContent);
      dot.addEventListener('click', go.bind(null, k));
      dotsBox.appendChild(dot);
      dots.push(dot);
    }
    update();
  }

  prev.addEventListener('click', function () { go(current() - 1); });
  next.addEventListener('click', function () { go(current() + 1); });

  var ticking = false;
  track.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () { ticking = false; update(); });
  });
  window.addEventListener('resize', buildDots);

  carousel.classList.add('is-ready');
  buildDots();
});
