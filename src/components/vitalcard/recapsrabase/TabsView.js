import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { useDispatch, useSelector } from 'react-redux';
import { makeStyles } from '@material-ui/core/styles';
import AppBar from '@material-ui/core/AppBar';
import Tabs from '@material-ui/core/Tabs';
import Tab from '@material-ui/core/Tab';
import Typography from '@material-ui/core/Typography';
import Box from '@material-ui/core/Box';
import { useTranslate } from 'react-admin';
import DialogBranchCompany from '../../commons/branchcompany/DialogBranchCompany';
import { setShowModalEmpreSucur } from '../../commons/branchcompany/DialogBranchCompanySlice';
import TarjetasView from './first-tab/TarjetasView';
import PagosDigitales from './second-tab/PagosDigitales';

function TabPanel(props) {
    const {
        children, value, index, ...other
    } = props;
    return (
        <div
            role="tabpanel"
            hidden={value !== index}
            id={`recapsrabase-tabpanel-${index}`}
            aria-labelledby={`recapsrabase-tab-${index}`}
            {...other}
        >
            {value === index && (
                <Box p={1}>
                    <Typography variant="inherit">
                        {children}
                    </Typography>
                </Box>
            )}
        </div>
    );
}

TabPanel.propTypes = {
    children: PropTypes.node,
    index: PropTypes.any.isRequired,
    value: PropTypes.any.isRequired,
};

function a11yProps(index) {
    return {
        id: `recapsrabase-tab-${index}`,
        'aria-controls': `recapsrabase-tabpanel-${index}`,
    };
}

const useStyles = makeStyles((theme) => ({
    root: {
        flexGrow: 1,
        width: '100%',
        backgroundColor: theme.palette.background.paper,
    },
}));

const TabsView = () => {
    const classes = useStyles();
    const translate = useTranslate();
    const dispatch = useDispatch();
    const [value, setValue] = useState(0);
    const idSucursal = useSelector((state) => state.dialogBranchCompany.sucursalId);

    const handleChange = (event, newValue) => {
        setValue(newValue);
    };

    const onSelectBusinessAndSucursal = () => {
        dispatch(setShowModalEmpreSucur(false));
    };

    if (!idSucursal || idSucursal === 0) {
        return (
            <div className={classes.root}>
                <DialogBranchCompany onLoadFarmacys={onSelectBusinessAndSucursal} />
            </div>
        );
    }

    return (
        <div className={classes.root}>
            <DialogBranchCompany onLoadFarmacys={onSelectBusinessAndSucursal} />
            <AppBar position="static" color="default">
                <Tabs
                    value={value}
                    onChange={handleChange}
                    indicatorColor="primary"
                    textColor="primary"
                    variant="scrollable"
                    scrollButtons="auto"
                    aria-label="recaps base tabs"
                >
                    <Tab fullWidth={true} label={translate('recapsrabase.tabview.cards', { _: 'Tarjetas' })} {...a11yProps(0)} />
                    <Tab fullWidth={true} label={translate('recapsrabase.tabview.digital_payments', { _: 'Pagos digitales' })} {...a11yProps(1)} />
                </Tabs>
            </AppBar>
            <TabPanel value={value} index={0}>
                <TarjetasView idSucursal={idSucursal} />
            </TabPanel>
            <TabPanel value={value} index={1}>
                <PagosDigitales idSucursal={idSucursal} />
            </TabPanel>
        </div>
    );
};

export default TabsView;
