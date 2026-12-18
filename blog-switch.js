/* Master switch for the blog. Loaded in the <head> of index.html and blog/index.html.

   While BLOG_ENABLED is false:
   - the main page hides its "Blog" button and the "here" link (everything marked data-blog),
   - /blog/ sends visitors back to the main page.
   To publish the blog, change the value below to true and push. Nothing else needs to change.

   The blog is still visible for you while it is off:
   - on localhost / 127.0.0.1 (python3 -m http.server, local-editor/server.py),
   - on the live site after running   localStorage.blogPreview = '1'   in the browser console
     (remove it again with   localStorage.removeItem('blogPreview')).

   Note: this is a client-side switch, not access control. The files stay publicly reachable by URL. */
(function () {
  var BLOG_ENABLED = false;

  var local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  var preview = false;
  try { preview = localStorage.getItem('blogPreview') === '1'; } catch (e) { /* storage blocked */ }

  var root = document.documentElement;
  if (BLOG_ENABLED || local || preview) {
    root.classList.add('blog-on');
  } else if (/\/blog(\/|$)/.test(location.pathname)) {
    root.classList.add('blog-off');                       // hide the page while redirecting
    var src = document.currentScript && document.currentScript.src;
    location.replace(src ? new URL('./', src).href : '../');
  }
})();
