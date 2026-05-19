// eslint-disable-next-line no-unused-vars
import React from 'react';
import PhoneCallbackIcon from '@material-ui/icons/PhoneCallback';
import TabsView from './TabsView';
// eslint-disable-next-line import/no-named-as-default
import ParamEdit from './second-tab/EditParametrization';
// eslint-disable-next-line import/no-named-as-default
import CreateParametrization from './second-tab/CreateParametrization';

export default {
    list: TabsView,
    edit: ParamEdit,
    create: CreateParametrization,
    icon: PhoneCallbackIcon,
};
