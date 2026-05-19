import React, { useCallback, useState } from 'react';
import {
    Dialog, DialogActions, DialogContent, DialogTitle,
} from '@material-ui/core';
import {
    FormDataConsumer, ReferenceInput, required, SelectInput, SimpleForm,
} from 'react-admin';
import Button from '@material-ui/core/Button';
import IconCancel from '@material-ui/icons/Cancel';
import PictureAsPdfIcon from '@material-ui/icons/PictureAsPdf';
import FontDownloadOutlinedIcon from '@material-ui/icons/FontDownloadOutlined';
import SaveAltIcon from '@material-ui/icons/SaveAlt';

function DialogFileDebitAutomatic() {
    const [showDialog, setShowDialog] = useState(false);
    return (
        <Dialog open={showDialog} aria-label="Reportes" fullWidth>
            <DialogTitle>Reportes</DialogTitle>
            <DialogActions>
                <Button
                    type="button"
                    color='primary'
                    variant="contained"
                    style={{ width: 'auto' }}
                >TXT  <FontDownloadOutlinedIcon /></Button>
                <Button
                    label="Pdf"
                    variant="contained"
                    style={{ width: 'auto' }}
                >
                    PDF  <PictureAsPdfIcon />
                </Button>
            </DialogActions>
        </Dialog>

    );
}

export default DialogFileDebitAutomatic;
