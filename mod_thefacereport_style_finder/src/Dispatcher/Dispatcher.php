<?php

/**
 * @package     KnownByOne.Module
 * @subpackage  mod_thefacereport_style_finder
 *
 * @copyright   (C) 2026 Known by One, LLC <https://thefacereport.com/>
 * @license     GNU General Public License version 2 or later; see LICENSE.txt
 */

namespace KnownByOne\Module\TheFaceReportStyleFinder\Site\Dispatcher;

defined('_JEXEC') or die;

use Joomla\CMS\Dispatcher\AbstractModuleDispatcher;
use Joomla\CMS\Helper\HelperFactoryAwareInterface;
use Joomla\CMS\Helper\HelperFactoryAwareTrait;

class Dispatcher extends AbstractModuleDispatcher implements HelperFactoryAwareInterface
{
    use HelperFactoryAwareTrait;

    protected function getLayoutData(): array
    {
        $data   = parent::getLayoutData();
        $params = $data['params'];

        $theme        = (string) $params->get('theme', 'light');
        $defaultMode  = (string) $params->get('default_mode', 'quiz');
        $defaultShape = (string) $params->get('default_shape', 'oval');
        $showTitle    = (bool) $params->get('show_title', 1);
        $widgetTitle  = trim((string) $params->get('widget_title', 'Face Shape Style Finder'));

        if (!in_array($theme, ['light', 'dark'], true)) {
            $theme = 'light';
        }

        if (!in_array($defaultMode, ['quiz', 'browse'], true)) {
            $defaultMode = 'quiz';
        }

        $validShapes = ['oval', 'round', 'square', 'heart', 'diamond', 'oblong'];
        if (!in_array($defaultShape, $validShapes, true)) {
            $defaultShape = 'oval';
        }

        if ($widgetTitle === '') {
            $widgetTitle = 'Face Shape Style Finder';
        }

        $helper       = $this->getHelperFactory()->getHelper('StyleFinderHelper');
        $catalog      = $helper->getCatalog();
        $defaultGuide = $helper->getShapeGuide($defaultShape);

        $data['catalog']      = $catalog;
        $data['defaultGuide'] = $defaultGuide;
        $data['theme']        = $theme;
        $data['defaultMode']  = $defaultMode;
        $data['defaultShape'] = $defaultShape;
        $data['showTitle']    = $showTitle;
        $data['widgetTitle']  = $widgetTitle;

        return $data;
    }
}
