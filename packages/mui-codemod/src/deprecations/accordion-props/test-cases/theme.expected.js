fn({
  MuiAccordion: {
    defaultProps: {
      slots: {
        transition: CustomTransition
      },

      slotProps: {
        transition: { unmountOnExit: true }
      }
    },
  },
});

fn({
  MuiAccordion: {
    defaultProps: {
      slots: { transition: SlotTransition }
    },
  },
});

fn({
  MuiAccordion: {
    defaultProps: {
      slotProps: { transition: {
        ...{ unmountOnExit: true },
        ...{ id: 'test' }
      } }
    },
  },
});

fn({
  MuiAccordion: {
    defaultProps: {
      slots: {
        ...slots,
        transition: CustomTransition
      },

      slotProps: {
        ...slotProps,
        transition: { unmountOnExit: true }
      }
    },
  },
});
