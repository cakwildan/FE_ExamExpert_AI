import Swal from 'sweetalert2';

// Default SweetAlert configuration for consistency
const defaultConfig = {
  toast: false,
  showConfirmButton: true,
  confirmButtonColor: '#000000',
  cancelButtonColor: '#6b7280',
  customClass: {
    popup: 'swal-popup-custom',
    title: 'swal-title-custom',
    content: 'swal-content-custom',
    confirmButton: 'swal-confirm-custom',
    cancelButton: 'swal-cancel-custom',
  },
  buttonsStyling: false,
};

// Toast configuration for quick notifications
const toastConfig = {
  toast: true,
  position: 'top-end' as const,
  showConfirmButton: false,
  timer: 3000,
  timerProgressBar: true,
  customClass: {
    popup: 'swal-toast-custom',
  },
  didOpen: (toast: HTMLElement) => {
    toast.addEventListener('mouseenter', Swal.stopTimer);
    toast.addEventListener('mouseleave', Swal.resumeTimer);
  }
};

// SweetAlert wrapper functions
export const sweetAlert = {
  // Success notification
  success: (message: string, title: string = 'Success!') => {
    return Swal.fire({
      ...defaultConfig,
      icon: 'success',
      title,
      text: message,
      confirmButtonText: 'OK'
    });
  },

  // Error notification
  error: (message: string, title: string = 'Error!') => {
    return Swal.fire({
      ...defaultConfig,
      icon: 'error',
      title,
      text: message,
      confirmButtonText: 'OK'
    });
  },

  // Warning notification
  warning: (message: string, title: string = 'Warning!') => {
    return Swal.fire({
      ...defaultConfig,
      icon: 'warning',
      title,
      text: message,
      confirmButtonText: 'OK'
    });
  },

  // Info notification
  info: (message: string, title: string = 'Information') => {
    return Swal.fire({
      ...defaultConfig,
      icon: 'info',
      title,
      text: message,
      confirmButtonText: 'OK'
    });
  },

  // Confirmation dialog
  confirm: (
    message: string, 
    title: string = 'Are you sure?',
    confirmText: string = 'Yes',
    cancelText: string = 'Cancel'
  ) => {
    return Swal.fire({
      ...defaultConfig,
      icon: 'question',
      title,
      text: message,
      showCancelButton: true,
      confirmButtonText: confirmText,
      cancelButtonText: cancelText,
    });
  },

  // Delete confirmation
  confirmDelete: (
    itemName: string = 'this item',
    title: string = 'Delete Confirmation'
  ) => {
    return Swal.fire({
      ...defaultConfig,
      icon: 'warning',
      title,
      text: `Are you sure you want to delete ${itemName}? This action cannot be undone.`,
      showCancelButton: true,
      confirmButtonText: 'Yes, Delete',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#dc2626', // Red color for delete
    });
  },

  // Toast notifications (for quick feedback)
  toast: {
    success: (message: string) => {
      return Swal.fire({
        ...toastConfig,
        icon: 'success',
        title: message
      });
    },

    error: (message: string) => {
      return Swal.fire({
        ...toastConfig,
        icon: 'error',
        title: message,
        timer: 4000, // Longer for errors
      });
    },

    warning: (message: string) => {
      return Swal.fire({
        ...toastConfig,
        icon: 'warning',
        title: message,
        timer: 4000,
      });
    },

    info: (message: string) => {
      return Swal.fire({
        ...toastConfig,
        icon: 'info',
        title: message
      });
    },
  },

  // Loading/Progress
  loading: (message: string = 'Loading...') => {
    return Swal.fire({
      title: message,
      allowOutsideClick: false,
      allowEscapeKey: false,
      showConfirmButton: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });
  },

  // Close loading
  close: () => {
    Swal.close();
  },

  // Custom input dialog
  input: (
    title: string,
    inputPlaceholder: string = '',
    inputType: 'text' | 'email' | 'password' | 'textarea' = 'text'
  ) => {
    return Swal.fire({
      ...defaultConfig,
      title,
      input: inputType,
      inputPlaceholder,
      showCancelButton: true,
      confirmButtonText: 'Submit',
      cancelButtonText: 'Cancel',
      inputValidator: (value) => {
        if (!value) {
          return 'This field is required!';
        }
      }
    });
  },
};

// Export default
export default sweetAlert;
