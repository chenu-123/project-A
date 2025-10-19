// Dashboard-specific functionality
document.addEventListener('DOMContentLoaded', function() {
  console.log('Dashboard loaded');
  
  // Any dashboard-specific functionality can go here
  // The chat widget and notifications are now handled by their separate files
  
  // Example: Dashboard-specific interactions
  const moodSlider = document.querySelector('.mood-slider input[type="range"]');
  if (moodSlider) {
    moodSlider.addEventListener('input', function() {
      console.log('Mood level:', this.value);
    });
  }

  const logMoodBtn = document.querySelector('.mood-tracker .btn-primary');
  if (logMoodBtn) {
    logMoodBtn.addEventListener('click', function() {
      const moodValue = moodSlider ? moodSlider.value : 3;
      console.log('Mood logged:', moodValue);
      alert('Mood logged successfully!');
    });
  }

  // Handle recommendation buttons
  const recommendationButtons = document.querySelectorAll('.recommendation-actions .btn');
  recommendationButtons.forEach(button => {
    button.addEventListener('click', function() {
      const title = this.closest('.recommendation-item').querySelector('.recommendation-title').textContent;
      alert(`Opening: ${title}`);
    });
  });

  // Handle quick access resource items
  const resourceItems = document.querySelectorAll('.resource-item');
  resourceItems.forEach(item => {
    item.addEventListener('click', function(e) {
      e.preventDefault();
      const resourceName = this.querySelector('span').textContent;
      alert(`Opening: ${resourceName}`);
    });
  });

  // Handle focus area tags
  const tags = document.querySelectorAll('.tag');
  tags.forEach(tag => {
    tag.addEventListener('click', function() {
      // Remove active class from all tags
      tags.forEach(t => t.classList.remove('active'));
      // Add active class to clicked tag
      this.classList.add('active');
      console.log('Selected focus area:', this.textContent);
    });
  });
});