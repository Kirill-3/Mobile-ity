from django.test.runner import DiscoverRunner
from django.apps import apps

class ManagedModelTestRunner(DiscoverRunner):
    """
    Test runner that forces models to be managed=True during testing,
    allowing Django to create the test database tables automatically.
    
    It prevents duplicate table creation errors by tracking which table names 
    have already been enabled.
    """
    def setup_test_environment(self, *args, **kwargs):
        self.unmanaged_models = []
        self.managed_tables = set()
        
        for app_config in apps.get_app_configs():
            for model in app_config.get_models():
                if not model._meta.managed:
                    table_name = model._meta.db_table
                    
                    if table_name not in self.managed_tables:
                        model._meta.managed = True
                        self.unmanaged_models.append(model)
                        self.managed_tables.add(table_name)
                    
        super().setup_test_environment(*args, **kwargs)

    def teardown_test_environment(self, *args, **kwargs):
        super().teardown_test_environment(*args, **kwargs)
        for model in self.unmanaged_models:
            model._meta.managed = False