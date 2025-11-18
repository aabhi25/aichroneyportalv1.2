// Widget version 2.2 - Fullscreen mobile experience
(function() {
  'use strict';
  
  console.log('[Hi Chroney Widget] Version 2.2 - Fullscreen mobile! 📱');
  
  const HiChroneyWidget = {
    init: async function(config) {
      if (!config || !config.businessAccountId) {
        console.error('[Hi Chroney] businessAccountId is required');
        return;
      }

      // Fetch widget settings from API to get latest colors
      const baseUrl = this.getBaseUrl();
      try {
        const response = await fetch(`${baseUrl}/api/widget-settings/public?businessAccountId=${encodeURIComponent(config.businessAccountId)}`);
        if (response.ok) {
          const settings = await response.json();
          console.log('[Hi Chroney] Loaded settings:', settings);
          this.config = {
            businessAccountId: config.businessAccountId,
            chatColor: settings.chatColor || '#9333ea',
            chatColorEnd: settings.chatColorEnd || '#3b82f6',
            buttonStyle: settings.buttonStyle || 'circular',
            buttonAnimation: settings.buttonAnimation || 'bounce',
            welcomeMessageType: settings.welcomeMessageType || 'ai_generated',
            widgetHeaderText: settings.widgetHeaderText || 'Hi Chroney',
            widgetWidth: settings.widgetWidth || '400',
            widgetHeight: settings.widgetHeight || '600',
            widgetPosition: settings.widgetPosition || 'bottom-right',
            bubbleSize: settings.bubbleSize || '60',
            autoOpenChat: settings.autoOpenChat || 'false',
            avatarType: settings.avatarType || 'none',
            avatarUrl: settings.avatarUrl || null
          };
          console.log('[Hi Chroney] Button will use colors:', this.config.chatColor, this.config.chatColorEnd);
          console.log('[Hi Chroney] Widget size:', this.config.widgetWidth, 'x', this.config.widgetHeight);
          console.log('[Hi Chroney] Avatar settings:', this.config.avatarType, this.config.avatarUrl);
        } else {
          // Fallback to config values if API fails
          this.config = {
            businessAccountId: config.businessAccountId,
            chatColor: config.chatColor || '#9333ea',
            chatColorEnd: config.chatColorEnd || '#3b82f6',
            buttonStyle: config.buttonStyle || 'circular',
            buttonAnimation: config.buttonAnimation || 'bounce',
            welcomeMessageType: config.welcomeMessageType || 'ai_generated',
            widgetWidth: config.widgetWidth || '400',
            widgetHeight: config.widgetHeight || '600',
            widgetPosition: config.widgetPosition || 'bottom-right',
            bubbleSize: config.bubbleSize || '60',
            autoOpenChat: config.autoOpenChat || 'false',
            avatarType: 'none',
            avatarUrl: null
          };
        }
      } catch (error) {
        console.warn('[Hi Chroney] Failed to fetch settings, using defaults:', error);
        this.config = {
          businessAccountId: config.businessAccountId,
          chatColor: config.chatColor || '#9333ea',
          chatColorEnd: config.chatColorEnd || '#3b82f6',
          buttonStyle: config.buttonStyle || 'circular',
          buttonAnimation: config.buttonAnimation || 'bounce',
          welcomeMessageType: config.welcomeMessageType || 'ai_generated',
          widgetWidth: config.widgetWidth || '400',
          widgetHeight: config.widgetHeight || '600',
          widgetPosition: config.widgetPosition || 'bottom-right',
          bubbleSize: config.bubbleSize || '60',
          autoOpenChat: config.autoOpenChat || 'false',
          avatarType: 'none',
          avatarUrl: null
        };
      }

      this.createWidget();
    },

    getBaseUrl: function() {
      const scripts = document.getElementsByTagName('script');
      for (let i = 0; i < scripts.length; i++) {
        const src = scripts[i].src;
        if (src && src.includes('/widget.js')) {
          try {
            const url = new URL(src);
            return `${url.protocol}//${url.host}`;
          } catch (e) {
            console.error('[Hi Chroney] Failed to parse script URL:', e);
          }
        }
      }
      return window.location.origin;
    },

    createWidget: function() {
      const baseUrl = this.getBaseUrl();
      
      // Parse position and size settings
      const position = this.config.widgetPosition || 'bottom-right';
      const [verticalPos, horizontalPos] = position.split('-');
      const bubbleSize = parseInt(this.config.bubbleSize, 10) || 60;
      
      // Set position styles based on configuration
      // For top position: 20px (button offset) + bubbleSize + 20px (gap) = bubbleSize + 40
      // For bottom position: same calculation for symmetry
      const positionStyles = {
        vertical: verticalPos === 'top' ? 'top: 20px;' : 'bottom: 20px;',
        horizontal: horizontalPos === 'right' ? 'right: 20px;' : 'left: 20px;',
        iframeVertical: verticalPos === 'top' ? `top: ${bubbleSize + 40}px;` : `bottom: ${bubbleSize + 40}px;`,
        iframeHorizontal: horizontalPos === 'right' ? 'right: 20px;' : 'left: 20px;'
      };
      
      // Add responsive styles to head
      const responsiveStyles = document.createElement('style');
      responsiveStyles.textContent = `
        /* Desktop styles */
        #hichroney-widget-container {
          position: fixed;
          ${positionStyles.vertical}
          ${positionStyles.horizontal}
          z-index: 999999;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }
        
        #hichroney-widget-iframe {
          display: none;
          position: fixed;
          ${positionStyles.iframeVertical}
          ${positionStyles.iframeHorizontal}
          width: ${this.config.widgetWidth}px;
          height: min(${this.config.widgetHeight}px, calc(100vh - ${bubbleSize + 80}px));
          max-height: calc(100vh - ${bubbleSize + 80}px);
          border: none;
          border-radius: 12px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
          z-index: 999998;
        }
        
        /* Tablet styles - respect configured size with responsive constraints */
        @media (max-width: 768px) {
          #hichroney-widget-iframe {
            width: min(${this.config.widgetWidth}px, calc(100vw - 20px));
            max-width: calc(100vw - 20px);
            max-height: calc(100vh - ${bubbleSize + 60}px);
            ${horizontalPos === 'right' ? 'right: 10px;' : 'left: 10px;'}
            ${verticalPos === 'bottom' ? `bottom: ${bubbleSize + 30}px;` : `top: ${bubbleSize + 30}px;`}
          }
          
          #hichroney-widget-container {
            ${horizontalPos === 'right' ? 'right: 10px;' : 'left: 10px;'}
            ${verticalPos === 'bottom' ? 'bottom: 10px;' : 'top: 10px;'}
          }
        }
        
        /* Mobile styles - fullscreen for intuitive experience */
        @media (max-width: 480px) {
          #hichroney-widget-iframe {
            width: 100vw !important;
            height: 100vh !important;
            max-width: 100vw !important;
            max-height: 100vh !important;
            top: 0 !important;
            left: 0 !important;
            right: 0 !important;
            bottom: 0 !important;
            border-radius: 0 !important;
            position: fixed !important;
          }
          
          #hichroney-widget-iframe.mobile-open {
            display: block !important;
          }
          
          #hichroney-widget-container {
            ${horizontalPos === 'right' ? 'right: 10px;' : 'left: 10px;'}
            ${verticalPos === 'bottom' ? 'bottom: 10px;' : 'top: 10px;'}
          }
          
          /* Hide button when chat is open on mobile for fullscreen experience */
          #hichroney-widget-container.mobile-chat-open {
            display: none;
          }
          
          #hichroney-widget-button {
            width: 56px !important;
            height: 56px !important;
          }
          
          #hichroney-widget-button.pill-style {
            padding: 0 16px !important;
            height: 48px !important;
          }
        }
        
        /* Animations */
        @keyframes hichroney-bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        
        @keyframes hichroney-avatar-pulse {
          0%, 100% { 
            box-shadow: 0 0 0 0 rgba(255, 255, 255, 0.7),
                        0 0 20px rgba(255, 255, 255, 0.3);
            transform: scale(1);
          }
          50% { 
            box-shadow: 0 0 0 8px rgba(255, 255, 255, 0),
                        0 0 30px rgba(255, 255, 255, 0.5);
            transform: scale(1.05);
          }
        }
        
        .hichroney-avatar-animated {
          animation: hichroney-avatar-pulse 3s ease-in-out infinite;
        }
      `;
      document.head.appendChild(responsiveStyles);
      
      // Create container
      const container = document.createElement('div');
      container.id = 'hichroney-widget-container';

      // Create iframe for the chat widget
      const iframe = document.createElement('iframe');
      iframe.id = 'hichroney-widget-iframe';
      
      // Build iframe URL with config
      const iframeUrl = new URL(`${baseUrl}/widget/chat`);
      iframeUrl.searchParams.set('businessAccountId', this.config.businessAccountId);
      iframeUrl.searchParams.set('chatColor', this.config.chatColor);
      iframeUrl.searchParams.set('chatColorEnd', this.config.chatColorEnd);
      iframeUrl.searchParams.set('buttonStyle', this.config.buttonStyle);
      iframeUrl.searchParams.set('buttonAnimation', this.config.buttonAnimation);
      iframeUrl.searchParams.set('welcomeMessageType', this.config.welcomeMessageType);
      
      iframe.src = iframeUrl.toString();

      // Create chat button
      const button = document.createElement('button');
      button.id = 'hichroney-widget-button';
      
      // Helper function to get avatar HTML or fallback icon
      const getAvatarOrIcon = (size = 24, addAnimation = false) => {
        const avatarType = this.config.avatarType;
        const avatarUrl = this.config.avatarUrl;
        
        if (avatarType && avatarType !== 'none') {
          const imgSrc = avatarType === 'custom' ? avatarUrl : `${baseUrl}/avatars/avatar-${avatarType.replace('preset-', '')}.png`;
          const animationClass = addAnimation ? 'hichroney-avatar-animated' : '';
          return `<img src="${imgSrc}" alt="AI Assistant" class="${animationClass}" style="width: ${size}px; height: ${size}px; border-radius: 50%; object-fit: cover; display: block;" />`;
        } else {
          return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
          </svg>`;
        }
      };
      
      button.innerHTML = getAvatarOrIcon(54, true);
      
      const gradientStyle = `linear-gradient(135deg, ${this.config.chatColor}, ${this.config.chatColorEnd})`;
      
      // Normalize settings to lowercase to handle case sensitivity from API
      const buttonStyle = (this.config.buttonStyle || 'circular').toLowerCase().trim();
      const buttonAnimation = (this.config.buttonAnimation || 'bounce').toLowerCase().trim();
      
      // Map button styles to border-radius and size
      let buttonStyles = {};
      switch (buttonStyle) {
        case 'circular':
          buttonStyles = { borderRadius: '50%', width: `${bubbleSize}px`, height: `${bubbleSize}px`, padding: '0' };
          break;
        case 'rounded':
          buttonStyles = { borderRadius: '16px', width: `${bubbleSize}px`, height: `${bubbleSize}px`, padding: '0' };
          break;
        case 'pill':
          const pillHeight = Math.floor(bubbleSize * 0.85);
          buttonStyles = { borderRadius: `${Math.floor(bubbleSize / 2)}px`, width: 'auto', height: `${pillHeight}px`, padding: '0 20px' };
          break;
        case 'minimal':
          buttonStyles = { borderRadius: '8px', width: `${Math.floor(bubbleSize * 0.93)}px`, height: `${Math.floor(bubbleSize * 0.93)}px`, padding: '0' };
          break;
        default:
          buttonStyles = { borderRadius: '50%', width: `${bubbleSize}px`, height: `${bubbleSize}px`, padding: '0' };
      }
      
      // Map animations to CSS animation property
      let animationStyle = '';
      let transitionStyle = 'transition: transform 0.2s, box-shadow 0.2s;';
      switch (buttonAnimation) {
        case 'bounce':
          animationStyle = 'animation: hichroney-bounce 2s ease-in-out infinite;';
          break;
        case 'none':
        default:
          animationStyle = '';
      }
      
      console.log('[Hi Chroney Widget] Button style:', buttonStyle, 'Animation:', buttonAnimation);
      
      button.style.cssText = `
        width: ${buttonStyles.width};
        height: ${buttonStyles.height};
        padding: ${buttonStyles.padding};
        border-radius: ${buttonStyles.borderRadius};
        background: ${gradientStyle};
        border: none;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        ${transitionStyle}
        ${animationStyle}
      `;

      // Add class for pill style to enable responsive styling
      if (buttonStyle === 'pill') {
        button.classList.add('pill-style');
        button.innerHTML = `
          <div style="display: flex; align-items: center; gap: 8px;">
            ${getAvatarOrIcon(46, true)}
            <span style="font-size: 14px; font-weight: 500;">Chat</span>
          </div>
        `;
      }


      // Button hover effect
      button.addEventListener('mouseenter', () => {
        button.style.transform = 'scale(1.05)';
        button.style.boxShadow = '0 6px 16px rgba(0, 0, 0, 0.2)';
      });
      button.addEventListener('mouseleave', () => {
        button.style.transform = 'scale(1)';
        button.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)';
      });

      // Toggle widget - Handle auto-open setting and remember user preference during session
      const storageKey = `hichroney-chat-closed-${this.config.businessAccountId}`;
      
      // Check if user closed the chat in this session
      const wasClosed = sessionStorage.getItem(storageKey) === 'true';
      
      // Determine initial state:
      // 1. If user explicitly closed it this session, keep it closed
      // 2. Otherwise, respect autoOpenChat setting (default is false)
      let isOpen = wasClosed ? false : (this.config.autoOpenChat === 'true');
      
      // Set initial state based on configuration
      iframe.style.display = isOpen ? 'block' : 'none';
      
      // Apply mobile classes if auto-opened on mobile
      const isMobile = window.innerWidth <= 480;
      if (isOpen) {
        if (isMobile) {
          container.classList.add('mobile-chat-open');
          iframe.classList.add('mobile-open');
          document.body.style.overflow = 'hidden';
        }
        if (this.config.autoOpenChat === 'true') {
          console.log('[Hi Chroney] Auto-opened chat on page load');
        }
      }
      
      // Set initial button icon based on state
      if (buttonStyle === 'pill') {
        button.innerHTML = isOpen ?
          `<div style="display: flex; align-items: center; gap: 8px;">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
            <span style="font-size: 14px; font-weight: 500;">Close</span>
          </div>` :
          `<div style="display: flex; align-items: center; gap: 8px;">
            ${getAvatarOrIcon(46, true)}
            <span style="font-size: 14px; font-weight: 500;">Chat</span>
          </div>`;
      } else {
        button.innerHTML = isOpen ?
          `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>` :
          getAvatarOrIcon(54, true);
      }
      
      button.addEventListener('click', () => {
        isOpen = !isOpen;
        iframe.style.display = isOpen ? 'block' : 'none';
        
        // Add mobile fullscreen classes
        const isMobile = window.innerWidth <= 480;
        if (isMobile) {
          if (isOpen) {
            container.classList.add('mobile-chat-open');
            iframe.classList.add('mobile-open');
            // Prevent body scroll on mobile when chat is open
            document.body.style.overflow = 'hidden';
          } else {
            container.classList.remove('mobile-chat-open');
            iframe.classList.remove('mobile-open');
            // Restore body scroll
            document.body.style.overflow = '';
          }
        }
        
        // Remember user preference in session storage
        if (isOpen) {
          // User opened the chat - remove the flag so it stays open on refresh
          sessionStorage.removeItem(storageKey);
        } else {
          // User closed the chat - remember this for the session
          sessionStorage.setItem(storageKey, 'true');
        }
        
        // Update button icon based on style
        if (buttonStyle === 'pill') {
          button.innerHTML = isOpen ?
            `<div style="display: flex; align-items: center; gap: 8px;">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
              <span style="font-size: 14px; font-weight: 500;">Close</span>
            </div>` :
            `<div style="display: flex; align-items: center; gap: 8px;">
              ${getAvatarOrIcon(46, true)}
              <span style="font-size: 14px; font-weight: 500;">Chat</span>
            </div>`;
        } else {
          button.innerHTML = isOpen ? 
            `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>` :
            getAvatarOrIcon(54, true);
        }
      });

      // Listen for close requests from iframe (for mobile close button)
      window.addEventListener('message', (event) => {
        // Verify the message is from our iframe
        const iframeUrl = new URL(iframe.src);
        
        // Check if origin matches or if message is from same origin as iframe
        const isSameOrigin = event.origin === iframeUrl.origin || 
                            event.origin === window.location.origin ||
                            event.source === iframe.contentWindow;
        
        if (!isSameOrigin) {
          console.log('[Hi Chroney Widget] Ignoring message from different origin:', event.origin);
          return;
        }
        
        if (event.data === 'CLOSE_WIDGET') {
          console.log('[Hi Chroney Widget] Closing widget via message');
          // Simulate button click to close
          button.click();
        }
      });
      
      // Append elements
      container.appendChild(button);
      document.body.appendChild(container);
      document.body.appendChild(iframe);
    }
  };

  // Auto-initialize if data-config attribute exists
  window.addEventListener('DOMContentLoaded', function() {
    const script = document.querySelector('script[data-config]');
    if (script) {
      try {
        const config = JSON.parse(script.getAttribute('data-config'));
        HiChroneyWidget.init(config);
      } catch (e) {
        console.error('[Hi Chroney] Failed to parse widget config:', e);
      }
    }
  });

  // Expose to global scope
  window.HiChroneyWidget = HiChroneyWidget;
})();
