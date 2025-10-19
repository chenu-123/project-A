// Survey functionality
(function() {
  'use strict';

  let currentStep = 1;
  const totalSteps = 5;
  const surveyData = {};

  // Initialize when DOM is ready
  document.addEventListener('DOMContentLoaded', function() {
    initializeSurvey();
    setupEventListeners();
    loadSavedProgress();
  });

  function initializeSurvey() {
    // Initialize sliders
    const sliders = document.querySelectorAll('.slider');
    sliders.forEach(slider => {
      updateSliderValue(slider);
      slider.addEventListener('input', function() {
        updateSliderValue(this);
      });
    });

    // Show first step
    showStep(currentStep);
  }

  function updateSliderValue(slider) {
    const valueSpan = slider.parentElement.querySelector('.slider-value');
    if (valueSpan) {
      valueSpan.textContent = slider.value;
    }
  }

  function setupEventListeners() {
    // Navigation buttons
    document.getElementById('nextBtn').addEventListener('click', handleNext);
    document.getElementById('prevBtn').addEventListener('click', handlePrev);
    document.getElementById('submitBtn').addEventListener('click', handleSubmit);

    // Step clicks
    document.querySelectorAll('.step').forEach(step => {
      step.addEventListener('click', function() {
        const targetStep = parseInt(this.dataset.step);
        if (targetStep < currentStep || validateStep(currentStep)) {
          currentStep = targetStep;
          showStep(currentStep);
        }
      });
    });

    // Auto-save on input
    document.getElementById('surveyForm').addEventListener('input', function() {
      saveSurveyData();
      updateProgress();
    });

    // Initialize chat widget if available
    if (typeof initMentiAIChat === 'function') {
      initMentiAIChat();
    }
  }

  function showStep(step) {
    // Hide all sections
    document.querySelectorAll('.survey-section').forEach(section => {
      section.classList.remove('active');
    });

    // Show current section
    const currentSection = document.getElementById(`step${step}`);
    if (currentSection) {
      currentSection.classList.add('active');
    } else if (step === totalSteps + 1) {
      document.getElementById('success').classList.add('active');
    }

    // Update stepper
    updateStepper();

    // Update navigation buttons
    updateNavigation();

    // Update step text
    document.getElementById('current-step').textContent = Math.min(step, totalSteps);
  }

  function updateStepper() {
    document.querySelectorAll('.step').forEach((step, index) => {
      const stepNum = index + 1;
      step.classList.remove('active', 'completed');

      if (stepNum === currentStep && currentStep <= totalSteps) {
        step.classList.add('active');
      } else if (stepNum < currentStep) {
        step.classList.add('completed');
      }
    });
  }

  function updateNavigation() {
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const submitBtn = document.getElementById('submitBtn');

    // Previous button
    prevBtn.style.display = currentStep > 1 && currentStep <= totalSteps ? 'flex' : 'none';

    // Next/Submit buttons
    if (currentStep < totalSteps) {
      nextBtn.style.display = 'flex';
      submitBtn.style.display = 'none';
    } else if (currentStep === totalSteps) {
      nextBtn.style.display = 'none';
      submitBtn.style.display = 'flex';
    } else {
      nextBtn.style.display = 'none';
      submitBtn.style.display = 'none';
      prevBtn.style.display = 'none';
    }
  }

  function handleNext() {
    if (validateStep(currentStep)) {
      saveSurveyData();
      currentStep++;
      showStep(currentStep);
      saveProgress();
    }
  }

  function handlePrev() {
    if (currentStep > 1) {
      currentStep--;
      showStep(currentStep);
    }
  }

  function handleSubmit() {
    if (validateStep(currentStep)) {
      saveSurveyData();
      submitSurvey();
    }
  }

  // Validation disabled (always returns true)
  function validateStep(step) {
    /*
    const section = document.getElementById(`step${step}`);
    if (!section) return true;

    let isValid = true;
    let missingFields = [];

    // Reset old highlights
    section.querySelectorAll('.form-group').forEach(group => {
      group.classList.remove('error');
    });

    // Check required radio groups
    const radioGroups = {};
    section.querySelectorAll('input[type="radio"]').forEach(radio => {
      if (!radioGroups[radio.name]) {
        radioGroups[radio.name] = { checked: false, group: radio.closest('.form-group') };
      }
      if (radio.checked) {
        radioGroups[radio.name].checked = true;
      }
    });
    for (let name in radioGroups) {
      if (!radioGroups[name].checked) {
        isValid = false;
        missingFields.push(name);
        radioGroups[name].group.classList.add('error');
      }
    }

    // Check required selects
    section.querySelectorAll('select').forEach(select => {
      if (select.value === '') {
        isValid = false;
        missingFields.push(select.name || select.id);
        select.closest('.form-group').classList.add('error');
      }
    });

    if (!isValid) {
      showValidationMessage(missingFields, section);
    }

    return isValid;
    */

    return true; // disable validation
  }

  function saveSurveyData() {
    const formData = new FormData(document.getElementById('surveyForm'));

    // Save all form data
    for (let [key, value] of formData.entries()) {
      if (!surveyData[key]) {
        surveyData[key] = [];
      }
      if (!surveyData[key].includes(value)) {
        surveyData[key].push(value);
      }
    }

    // Clean up single values
    for (let key in surveyData) {
      if (surveyData[key].length === 1) {
        surveyData[key] = surveyData[key][0];
      }
    }
  }

  function saveProgress() {
    const progress = {
      currentStep: currentStep,
      surveyData: surveyData,
      timestamp: Date.now()
    };
    localStorage.setItem('mentiai_survey_progress', JSON.stringify(progress));
  }

  function loadSavedProgress() {
    const saved = localStorage.getItem('mentiai_survey_progress');
    if (saved) {
      try {
        const progress = JSON.parse(saved);
        // Check if saved within last 24 hours
        if (Date.now() - progress.timestamp < 24 * 60 * 60 * 1000) {
          if (confirm('You have a saved survey in progress. Would you like to continue where you left off?')) {
            currentStep = progress.currentStep;
            Object.assign(surveyData, progress.surveyData);
            restoreFormData();
            showStep(currentStep);
            updateProgress();
          }
        }
      } catch (e) {
        console.error('Error loading saved progress:', e);
      }
    }
  }

  function restoreFormData() {
    for (let key in surveyData) {
      const value = surveyData[key];

      if (Array.isArray(value)) {
        // Handle checkboxes
        value.forEach(val => {
          const checkbox = document.querySelector(`input[name="${key}"][value="${val}"]`);
          if (checkbox) checkbox.checked = true;
        });
      } else {
        // Handle radios and other inputs
        const input = document.querySelector(`input[name="${key}"][value="${value}"]`);
        if (input && input.type === 'radio') {
          input.checked = true;
        } else {
          // Handle text inputs, textareas, selects
          const field = document.querySelector(`[name="${key}"]`);
          if (field) {
            field.value = value;
            // Update slider display if needed
            if (field.type === 'range') {
              updateSliderValue(field);
            }
          }
        }
      }
    }
  }

  function updateProgress() {
    const totalQuestions = document.querySelectorAll('input[type="radio"], input[type="checkbox"], select, textarea').length;
    let answeredQuestions = 0;

    // Count answered questions
    document.querySelectorAll('input[type="radio"]:checked, input[type="checkbox"]:checked').forEach(() => {
      answeredQuestions++;
    });

    document.querySelectorAll('select').forEach(select => {
      if (select.value) answeredQuestions++;
    });

    document.querySelectorAll('textarea').forEach(textarea => {
      if (textarea.value.trim()) answeredQuestions++;
    });

    // Update summary if on final step
    if (currentStep === totalSteps) {
      const answeredCount = document.getElementById('answered-count');
      const completionPercent = document.getElementById('completion-percent');

      if (answeredCount) answeredCount.textContent = answeredQuestions;
      if (completionPercent) {
        const percentage = Math.round((answeredQuestions / totalQuestions) * 100);
        completionPercent.textContent = percentage + '%';
      }
    }
  }

  function submitSurvey() {
    // Show loading state
    const submitBtn = document.getElementById('submitBtn');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Submitting...';
    submitBtn.disabled = true;

    // Simulate API call
    setTimeout(() => {
      // Clear saved progress
      localStorage.removeItem('mentiai_survey_progress');

      // Log survey data (in real app, send to backend)
      console.log('Survey submitted:', surveyData);

      // Show success
      currentStep = totalSteps + 1;
      showStep(currentStep);

      // Reset button
      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
    }, 1500);
  }

  // Export for testing
  window.surveyDebug = {
    getCurrentStep: () => currentStep,
    getSurveyData: () => surveyData,
    resetSurvey: () => {
      currentStep = 1;
      Object.keys(surveyData).forEach(key => delete surveyData[key]);
      document.getElementById('surveyForm').reset();
      localStorage.removeItem('mentiai_survey_progress');
      showStep(1);
    }
  };
})();
