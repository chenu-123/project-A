// Complete Standalone Notifications System - Fixed Positioning
(function() {
  'use strict';

  function initNotifications() {
    // Check if notifications are already initialized to prevent duplicates
    if (document.querySelector('.notification-system')) {
      return;
    }

    // Create the complete notification system
    const notificationSystem = document.createElement('div');
    notificationSystem.className = 'notification-system';
    notificationSystem.innerHTML = `
      <div class="notification-icon" id="notification-icon">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path>
          <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
        </svg>
        <div class="notification-badge">2</div>
        <div class="notification-popup" id="notification-popup">
          <div class="notification-header">
            <h3>Notifications</h3>
            <span id="mark-all-read">Mark all as read</span>
          </div>
          <div class="notification-list">
            <div class="notification-item unread">
              <div class="notification-dot"></div>
              <div class="notification-content">
                <p><strong>Survey Reminder</strong></p>
                <p>Your weekly wellness survey is now available</p>
                <span class="notification-time">2 hours ago</span>
              </div>
            </div>
            <div class="notification-item unread">
              <div class="notification-dot"></div>
              <div class="notification-content">
                <p><strong>Resource Added</strong></p>
                <p>New exam stress management guide added to Resources</p>
                <span class="notification-time">1 day ago</span>
              </div>
            </div>
            <div class="notification-item">
              <div class="notification-content">
                <p><strong>Progress Update</strong></p>
                <p>You've made great progress in stress management this month!</p>
                <span class="notification-time">3 days ago</span>
              </div>
            </div>
          </div>
          <div class="notification-footer">
            <a href="#">View all notifications</a>
          </div>
        </div>
      </div>
    `;

    // Find the user-actions container
    const userActions = document.querySelector('.user-actions');
    
    if (userActions) {
      // Insert the notification system as the FIRST child of user-actions
      // This will place it BEFORE the user profile
      const firstChild = userActions.firstChild;
      if (firstChild) {
        userActions.insertBefore(notificationSystem, firstChild);
      } else {
        userActions.appendChild(notificationSystem);
      }
    } else {
      // Fallback: insert into header or body
      const targetContainer = document.querySelector('header') || document.body;
      targetContainer.appendChild(notificationSystem);
      notificationSystem.classList.add('fixed-position');
    }

    // Add all the CSS styles
    const styles = document.createElement('style');
    styles.textContent = `
      /* Ensure user-actions displays items in a row with proper spacing */
      .user-actions {
        display: flex !important;
        align-items: center !important;
        gap: 16px !important;
      }

      /* Notification system should be inline-flex and positioned correctly */
      .notification-system {
        display: inline-flex !important;
        align-items: center !important;
        position: relative !important;
        order: 1 !important; /* Notifications first */
      }

      /* User profile should come after notifications */
      .user-profile {
        order: 2 !important; /* Profile second */
      }

      .notification-system.fixed-position {
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 1001;
      }

      .notification-icon {
        position: relative;
        cursor: pointer;
        padding: 8px;
        border-radius: 8px;
        transition: background-color 0.2s;
        display: inline-flex;
        align-items: center;
        justify-content: center;
      }

      .notification-icon:hover {
        background-color: rgba(0, 0, 0, 0.05);
      }

      .notification-icon svg {
        color: #6b7280;
        transition: color 0.2s;
      }

      .notification-icon:hover svg {
        color: #4f46e5;
      }

      .notification-badge {
        position: absolute;
        top: -2px;
        right: -2px;
        background-color: #ef4444;
        color: white;
        border-radius: 50%;
        width: 18px;
        height: 18px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 11px;
        font-weight: 600;
        border: 2px solid white;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      }

      .notification-popup {
        position: absolute;
        top: calc(100% + 8px);
        right: 0;
        width: 320px;
        max-height: 400px;
        background: white;
        border-radius: 12px;
        box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
        opacity: 0;
        visibility: hidden;
        transform: translateY(-10px);
        transition: all 0.3s ease;
        z-index: 1000;
        overflow: hidden;
        border: 1px solid #e5e7eb;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      }

      .notification-popup.show {
        opacity: 1;
        visibility: visible;
        transform: translateY(0);
      }

      .notification-header {
        padding: 16px;
        border-bottom: 1px solid #e5e7eb;
        display: flex;
        justify-content: space-between;
        align-items: center;
        background-color: #f8f9fa;
      }

      .notification-header h3 {
        margin: 0;
        font-size: 16px;
        font-weight: 600;
        color: #1f2937;
      }

      .notification-header span {
        font-size: 12px;
        color: #6b7280;
        cursor: pointer;
        transition: color 0.2s;
      }

      .notification-header span:hover {
        color: #4f46e5;
      }

      .notification-list {
        max-height: 250px;
        overflow-y: auto;
      }

      .notification-item {
        padding: 12px 16px;
        border-bottom: 1px solid #f3f4f6;
        cursor: pointer;
        transition: background-color 0.2s;
        display: flex;
        align-items: flex-start;
        gap: 12px;
      }

      .notification-item:hover {
        background-color: #f9fafb;
      }

      .notification-item:last-child {
        border-bottom: none;
      }

      .notification-item.unread {
        background-color: #eff6ff;
        border-left: 3px solid #3b82f6;
      }

      .notification-dot {
        width: 8px;
        height: 8px;
        background-color: #3b82f6;
        border-radius: 50%;
        margin-top: 6px;
        flex-shrink: 0;
      }

      .notification-content {
        flex: 1;
        min-width: 0;
      }

      .notification-content p {
        margin: 0 0 4px 0;
        font-size: 14px;
        line-height: 1.4;
        color: #1f2937;
      }

      .notification-content strong {
        font-weight: 600;
        color: #1f2937;
      }

      .notification-time {
        font-size: 12px;
        color: #6b7280;
      }

      .notification-footer {
        padding: 12px 16px;
        border-top: 1px solid #e5e7eb;
        text-align: center;
        background-color: #f8f9fa;
      }

      .notification-footer a {
        font-size: 13px;
        color: #4f46e5;
        text-decoration: none;
        font-weight: 500;
        transition: color 0.2s;
      }

      .notification-footer a:hover {
        color: #3730a3;
      }
    `;

    document.head.appendChild(styles);

    // Set up all event listeners
    setupNotificationEvents();
  }

  function setupNotificationEvents() {
    const notificationIcon = document.getElementById('notification-icon');
    const notificationPopup = document.getElementById('notification-popup');
    const markAllReadBtn = document.getElementById('mark-all-read');
    const notificationBadge = document.querySelector('.notification-badge');

    if (!notificationIcon || !notificationPopup) {
      return;
    }

    // Toggle notification popup when clicking the notification icon
    notificationIcon.addEventListener('click', function(e) {
      e.stopPropagation();
      notificationPopup.classList.toggle('show');
    });

    // Close notification popup when clicking outside
    document.addEventListener('click', function(e) {
      if (!notificationPopup.contains(e.target) && !notificationIcon.contains(e.target)) {
        notificationPopup.classList.remove('show');
      }
    });

    // Mark all notifications as read
    if (markAllReadBtn) {
      markAllReadBtn.addEventListener('click', function() {
        const unreadNotifications = document.querySelectorAll('.notification-item.unread');
        unreadNotifications.forEach(item => {
          item.classList.remove('unread');
        });
        
        // Update the notification badge
        if (notificationBadge) {
          notificationBadge.style.display = 'none';
        }
      });
    }

    // Individual notification item click handler
    const notificationItems = document.querySelectorAll('.notification-item');
    notificationItems.forEach(item => {
      item.addEventListener('click', function() {
        if (this.classList.contains('unread')) {
          this.classList.remove('unread');
          
          // Update notification badge count
          const remainingUnread = document.querySelectorAll('.notification-item.unread').length;
          if (notificationBadge) {
            if (remainingUnread === 0) {
              notificationBadge.style.display = 'none';
            } else {
              notificationBadge.textContent = remainingUnread;
            }
          }
        }
        
        // Handle navigation to the notification content
        const notificationContent = this.querySelector('.notification-content');
        if (notificationContent) {
          const titleElement = notificationContent.querySelector('strong');
          const title = titleElement ? titleElement.textContent : 'Notification';
          console.log(`Clicked notification: ${title}`);
        }
      });
    });
  }

  // Auto-initialize when DOM is loaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNotifications);
  } else {
    initNotifications();
  }

  // Make function globally available for manual initialization if needed
  window.initNotifications = initNotifications;
})();