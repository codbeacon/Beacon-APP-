(function () {

    // avoid duplicate loading
    if (window.COD_OTP_BOX_LOADED) {
      return
    } else {
      window.COD_OTP_BOX_LOADED = true
    }
  
    function loadScript () {
      var script = document.createElement('script');
      // TODO: Replace APP_HOST_PLACEHOLDER with your Railway domain before deploying theme extension
      script.src = 'https://APP_HOST_PLACEHOLDER/script.js?v=' + (new Date()).getTime();
      script.async = false;
      var head = document.getElementsByTagName('head')[0];
      head.insertBefore(script, head.lastChild);
    }
  
    try {
      setTimeout(function() {
        loadScript()
      }, 50)
    } catch(e) {
      console.log('Error Loading OTP Box, Please reach out to us via chat bubble')
    }
    
    const checkoutSelectors = 'div[class~="shopify-payment-button"],a[href="/checkout"], button[name="checkout"], input[name="checkout"], button[id="cart-checkout"], button[id="cart-sidebar-checkout"], button[class="mr-popup-offer-actions__checkout-button"] #checkout, #dynamic-checkout-cart, #checkout-main button[type="submit"], [data-step-footer] button[type="submit"], .step__footer button[type="submit"], .edit_checkout #continue_button, .cart__submit, .birdchime-disable-node';
    function disableCheckout () {

      console.log('Disable checkout from extension called...'+window.location)
      if (window.location.href.includes('products')){
        console.log("Products page found returning")
        enableCheckout()
        return;
      }
      console.log(' window.CODKingBlockEventListener'+ window.CODKingBlockEventListener)
      if (window.CODKingBlockEventListener==undefined){
          window.CODKingBlockEventListener =    function (e) {
            if (e) {
              e.preventDefault();
              e.stopPropagation();
            }
          }
      }
      document.body.querySelectorAll(checkoutSelectors).forEach(function(node) {
        console.log(node+'Attaching the event from extension...')
        //node.addEventListener('click',window.CODKingBlockEventListener)
        //window.CODKingBlockEventListener=preventDefaultCheckout
        //node.addEventListener('click', window.BirdchimeCheckoutEventListener , true);
        node.addEventListener('click', window.CODKingBlockEventListener , true);
        
        node.classList.add('birdchime-disable-node')
        
      });
    }
  
    function enableCheckout () {
      console.log('Enable from extension')
      document.body.querySelectorAll(checkoutSelectors).forEach(function(node) {
        node?.removeEventListener('click', window?.CODKingBlockEventListener );
        node?.removeEventListener('click', window?.CODKingEventListener );
        node.classList.remove('birdchime-disable-node')
      });
    }
  
    try {
      document.addEventListener("DOMContentLoaded", function(event) {
        disableCheckout()
      });
    } catch(e) {
      enableCheckout()
    }
  
  })();